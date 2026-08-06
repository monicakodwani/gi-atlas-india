#!/usr/bin/env python3
"""Validate the normalized dataset before the site is built.

Reads   data/extracted/gi-registry-extracted.csv
        data/normalized/gi-items.json
        data/normalized/stats.json
        data/corrections/manual-corrections.json
        data/enrichment/profiles/*.json
        src/data/collections.json
Writes  data/normalized/validation-report.md

Exit code 1 on any CRITICAL failure (structural problems that must block
the build). Extraction concerns that are already flagged per-record in the
data-quality report are reported as WARN and do not block.

Standard library only — runs in CI without extra installs.
"""

from __future__ import annotations

import csv
import json
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gi_common import APPROVED_CATEGORIES, APPROVED_STATES

ROOT = Path(__file__).resolve().parent.parent
EXTRACTED = ROOT / "data/extracted/gi-registry-extracted.csv"
NORMALIZED = ROOT / "data/normalized/gi-items.json"
STATS = ROOT / "data/normalized/stats.json"
CORRECTIONS = ROOT / "data/corrections/manual-corrections.json"
COLLECTIONS = ROOT / "src/data/collections.json"
ENRICHMENT_DIR = ROOT / "data/enrichment/profiles"
REPORT = ROOT / "data/normalized/validation-report.md"

critical: list[str] = []
warnings: list[str] = []
passed: list[str] = []


def check(ok: bool, message: str, level: str = "critical") -> None:
    if ok:
        passed.append(message)
    elif level == "critical":
        critical.append(message)
    else:
        warnings.append(message)


def main() -> None:
    rows = list(csv.DictReader(open(EXTRACTED, encoding="utf-8")))
    data = json.loads(NORMALIZED.read_text())
    items = data["items"]

    # ── Structural integrity ───────────────────────────────────────────
    check(len(items) == len(rows),
          f"No rows lost in normalization (extracted {len(rows)}, normalized {len(items)})")

    ids = [i["id"] for i in items]
    check(all(ids), "Every record has a stable ID")
    check(len(set(ids)) == len(ids), "IDs are unique")

    slugs = [i["slug"] for i in items]
    check(all(slugs), "Every record has a slug")
    check(len(set(slugs)) == len(slugs), "Slugs are unique")

    check(all(i["serialNumber"] for i in items), "Serial numbers present")
    serials = sorted(int(i["serialNumber"]) for i in items)
    check(serials == list(range(serials[0], serials[-1] + 1)),
          f"Serial numbers form a continuous range {serials[0]}–{serials[-1]}")

    check(all(i["name"] for i in items), "GI names are nonempty")
    check(all(i["applicationNumberRaw"] for i in items),
          "Raw application numbers preserved")
    check(all(i["stateRaw"] for i in items), "Raw state values preserved")
    check(all(i["categoryRaw"] for i in items), "Raw category values preserved")
    check(all(i["statusRaw"] for i in items), "Raw status values preserved")

    # ── Normalized vocabularies ────────────────────────────────────────
    bad_states = sorted(
        {s for i in items for s in i["states"] if s not in APPROVED_STATES}
    )
    check(not bad_states, f"All normalized states are in the approved list "
          f"(violations: {bad_states or 'none'})")

    bad_cats = sorted(
        {i["category"] for i in items
         if i["category"] not in APPROVED_CATEGORIES and i["category"] != "other"}
    )
    check(not bad_cats, f"All normalized categories are approved "
          f"(violations: {bad_cats or 'none'})")
    others = [i["id"] for i in items if i["category"] == "other"]
    check(not others, f"Records with unmapped category 'other': {others or 'none'}",
          level="warn")

    # ── Dates ──────────────────────────────────────────────────────────
    for i in items:
        if not i["filingDates"]:
            flagged = any(
                n.startswith(("unparseable-filing-date", "missing-filing-date"))
                for n in i["dataQuality"]["notes"]
            )
            check(flagged,
                  f"{i['id']}: no parsed filing date and not flagged", )
    date_flagged = sum(
        1 for i in items
        if any(n.startswith("unparseable-filing-date") for n in i["dataQuality"]["notes"])
    )
    if date_flagged:
        warnings.append(
            f"{date_flagged} record(s) have unparseable filing dates "
            "(kept raw, flagged for review — see data-quality-report.json)")
    for i in items:
        for d in i["filingDates"]:
            check(len(d) == 10 and d[4] == "-" and d[7] == "-",
                  f"{i['id']}: malformed ISO date {d}")

    # ── Source provenance ──────────────────────────────────────────────
    check(all(i["source"].get("snapshotDate") for i in items),
          "Source snapshot date present on every record")
    check(all(isinstance(i["source"].get("page"), int) for i in items),
          "Source page present on every record")

    # ── Corrections ────────────────────────────────────────────────────
    corrections = json.loads(CORRECTIONS.read_text())["corrections"]
    check(data.get("correctionsApplied") == len(corrections),
          f"All {len(corrections)} documented corrections were applied")

    # ── Stats reproducibility ──────────────────────────────────────────
    if STATS.exists():
        stats = json.loads(STATS.read_text())
        check(stats["totalItems"] == len(items),
              "stats.json totalItems matches dataset")
        recount: dict[str, int] = {}
        for i in items:
            for s in i["states"]:
                recount[s] = recount.get(s, 0) + 1
        stats_counts = {s["name"]: s["count"] for s in stats["states"]}
        check(recount == stats_counts, "State counts in stats.json are reproducible")
        cat_recount: dict[str, int] = {}
        for i in items:
            cat_recount[i["category"]] = cat_recount.get(i["category"], 0) + 1
        stats_cat = {c["slug"]: c["count"] for c in stats["categories"]}
        check(cat_recount == stats_cat, "Category counts in stats.json are reproducible")
    else:
        warnings.append("stats.json not yet generated — run scripts/generate_stats.py")

    # ── Collections ────────────────────────────────────────────────────
    slug_set = set(slugs)
    if COLLECTIONS.exists():
        collections = json.loads(COLLECTIONS.read_text())["collections"]
        for coll in collections:
            selection = coll.get("selection", {})
            if selection.get("type") == "manual":
                members = selection.get("memberSlugs", [])
                missing = [s for s in members if s not in slug_set]
                check(not missing,
                      f"Collection '{coll['slug']}': all {len(members)} member "
                      f"slugs resolve (missing: {missing or 'none'})")
            else:
                check(selection.get("type") in {"categories", "multi-state", "state"},
                      f"Collection '{coll['slug']}': known selection type")
    else:
        warnings.append("src/data/collections.json not present yet")

    # ── Enrichment profiles ────────────────────────────────────────────
    if ENRICHMENT_DIR.exists():
        for path in sorted(ENRICHMENT_DIR.glob("*.json")):
            profile = json.loads(path.read_text())
            check(profile.get("giSlug") in slug_set,
                  f"Enrichment {path.name}: giSlug resolves to a real record")
            if profile.get("editorialStatus") == "complete":
                check(bool(profile.get("sources")),
                      f"Enrichment {path.name}: marked complete but has no sources")
            for img in profile.get("images", []):
                complete = all(
                    img.get(k) for k in ("src", "creator", "license", "licenseUrl", "alt")
                )
                check(complete or not img.get("verified"),
                      f"Enrichment {path.name}: image marked verified without "
                      "complete license/attribution fields")

    # ── Report ─────────────────────────────────────────────────────────
    lines = [
        "# Data validation report",
        "",
        f"Generated: {date.today().isoformat()}  ",
        f"Dataset: {len(items)} records · snapshot {data['source']['snapshotDate']}",
        "",
        f"## Result: {'FAIL' if critical else 'PASS'}",
        "",
        f"- Checks passed: {len(passed)}",
        f"- Critical failures: {len(critical)}",
        f"- Warnings: {len(warnings)}",
        "",
    ]
    if critical:
        lines += ["## Critical failures", ""] + [f"- ✗ {m}" for m in critical] + [""]
    if warnings:
        lines += ["## Warnings (non-blocking)", ""] + [f"- ⚠ {m}" for m in warnings] + [""]
    lines += ["## Passed checks", ""] + [f"- ✓ {m}" for m in passed] + [""]
    REPORT.write_text("\n".join(lines))

    print(f"Validation {'FAILED' if critical else 'passed'}: "
          f"{len(passed)} ok, {len(critical)} critical, {len(warnings)} warnings "
          f"-> {REPORT.relative_to(ROOT)}")
    for m in critical:
        print(f"  CRITICAL: {m}", file=sys.stderr)
    if critical:
        sys.exit(1)


if __name__ == "__main__":
    main()
