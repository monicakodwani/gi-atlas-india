#!/usr/bin/env python3
"""Normalize the extracted GI registry rows into the site dataset.

Reads   data/extracted/gi-registry-extracted.csv   (verbatim extraction)
        data/corrections/manual-corrections.json   (documented fixes)
Writes  data/normalized/gi-items.json
        data/normalized/gi-items.csv
        data/normalized/data-quality-report.json

Principles (see docs/methodology and docs/data-dictionary.md):
- every raw value is preserved next to its normalized form;
- no row is ever dropped or merged — repeated names with different
  application numbers remain separate records;
- anything the pipeline cannot confidently interpret is flagged in the
  record's dataQuality block instead of being guessed;
- corrections come only from manual-corrections.json and each one is
  verified against the current raw value before being applied.

Standard library only.
"""

from __future__ import annotations

import csv
import json
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gi_common import (
    APPROVED_CATEGORIES,
    CATEGORY_MAP,
    SNAPSHOT_DATE,
    SOURCE_TITLE,
    collapse_ws,
    is_logo_registration,
    logo_base_name,
    parse_app_numbers,
    parse_dates,
    parse_state_cell,
    slugify,
)

ROOT = Path(__file__).resolve().parent.parent
EXTRACTED = ROOT / "data/extracted/gi-registry-extracted.csv"
CORRECTIONS = ROOT / "data/corrections/manual-corrections.json"
OUT_JSON = ROOT / "data/normalized/gi-items.json"
OUT_CSV = ROOT / "data/normalized/gi-items.csv"
OUT_QUALITY = ROOT / "data/normalized/data-quality-report.json"

CORRECTION_FIELDS = {"sl_no", "app_no", "name", "status", "date_of_filing", "goods", "state"}


def load_corrections() -> list[dict]:
    data = json.loads(CORRECTIONS.read_text())
    corrections = data.get("corrections", [])
    required = {
        "slNo",
        "field",
        "extractedValue",
        "correctedValue",
        "reason",
        "sourcePage",
        "date",
        "note",
    }
    for i, c in enumerate(corrections):
        missing = required - set(c)
        if missing:
            sys.exit(f"Correction #{i} is missing fields: {sorted(missing)}")
        if c["field"] not in CORRECTION_FIELDS:
            sys.exit(f"Correction #{i} targets unknown field {c['field']!r}")
    return corrections


def apply_corrections(rows: list[dict], corrections: list[dict]) -> list[dict]:
    by_sl = {r["sl_no"]: r for r in rows}
    for c in corrections:
        row = by_sl.get(str(c["slNo"]))
        if row is None:
            sys.exit(f"Correction for slNo {c['slNo']} matches no extracted row")
        current = row[c["field"]]
        if current != c["extractedValue"]:
            sys.exit(
                f"Correction for slNo {c['slNo']} field {c['field']!r}: "
                f"extractedValue {c['extractedValue']!r} does not match the "
                f"current raw value {current!r}. Update the correction entry."
            )
        row[c["field"]] = c["correctedValue"]
        row.setdefault("_corrected_fields", []).append(c["field"])
    return rows


def build_item(row: dict) -> dict:
    notes: list[str] = []

    name_raw = row["name"]
    name = collapse_ws(name_raw)
    if not name:
        notes.append("empty-name")

    app_raw = row["app_no"]
    app_numbers = parse_app_numbers(app_raw)
    if not app_numbers:
        notes.append("no-application-number")
    for n in app_numbers:
        if not n.isdigit():
            notes.append(f"non-numeric-application-number:{n}")

    status_raw = row["status"]
    status = collapse_ws(status_raw).lower()
    if status != "registered":
        notes.append(f"unexpected-status:{status_raw}")

    dates = parse_dates(row["date_of_filing"])
    for bad in dates["malformed"]:
        notes.append(f"unparseable-filing-date:{bad}")
    if not dates["dates"] and not dates["malformed"]:
        notes.append("missing-filing-date")

    goods_raw = row["goods"]
    category = CATEGORY_MAP.get(collapse_ws(goods_raw).lower())
    if category is None:
        category = "other"
        notes.append(f"unmapped-category:{goods_raw}")

    state_raw = row["state"]
    parsed_state = parse_state_cell(state_raw)
    for unknown in parsed_state["unknownTokens"]:
        notes.append(f"unrecognized-state-token:{unknown}")
    if not parsed_state["states"]:
        notes.append("no-recognized-state")

    logo = is_logo_registration(name)

    item = {
        "id": None,  # assigned after collision checks
        "serialNumber": row["sl_no"],
        "slug": None,  # assigned after collision checks
        "name": name,
        "nameRaw": name_raw,
        "applicationNumberRaw": app_raw,
        "applicationNumbers": app_numbers,
        "statusRaw": status_raw,
        "status": status,
        "filingDateRaw": row["date_of_filing"],
        "filingDates": dates["dates"],
        "primaryFilingDate": dates["dates"][0] if dates["dates"] else None,
        "categoryRaw": goods_raw,
        "category": category,
        "stateRaw": state_raw,
        "states": parsed_state["states"],
        "scope": parsed_state["scope"],
        "isLogoRegistration": logo,
        "possibleBaseEntrySlug": None,  # filled in a second pass
        "source": {
            "title": SOURCE_TITLE,
            "snapshotDate": SNAPSHOT_DATE,
            "page": int(row["source_page"]),
        },
        "dataQuality": {
            "requiresReview": False,  # set below
            "notes": notes,
            "correctedFields": row.get("_corrected_fields", []),
        },
        "enrichment": {"status": "not-started"},
    }
    return item


def assign_ids_and_slugs(items: list[dict]) -> None:
    """IDs derive from the first application number (stable across registry
    snapshots, unlike serial numbers). Slugs derive from the name, with the
    first application number appended when names repeat."""
    seen_ids: dict[str, dict] = {}
    seen_slugs: dict[str, dict] = {}
    for item in items:
        first_app = item["applicationNumbers"][0] if item["applicationNumbers"] else None
        base_id = (
            f"gi-{int(first_app):04d}"
            if first_app and first_app.isdigit()
            else f"gi-sl{int(item['serialNumber']):04d}"
        )
        if base_id in seen_ids:
            item["dataQuality"]["notes"].append(
                f"id-collision-with-serial:{seen_ids[base_id]['serialNumber']}"
            )
            base_id = f"{base_id}-sl{int(item['serialNumber']):04d}"
        seen_ids[base_id] = item
        item["id"] = base_id

        base_slug = slugify(item["name"]) or f"entry-{item['serialNumber']}"
        if base_slug in seen_slugs:
            suffix = first_app if first_app else f"sl{item['serialNumber']}"
            item["dataQuality"]["notes"].append(
                f"slug-collision-with-serial:{seen_slugs[base_slug]['serialNumber']}"
            )
            base_slug = f"{base_slug}-a{suffix}"
        seen_slugs[base_slug] = item
        item["slug"] = base_slug


def link_logo_entries(items: list[dict]) -> None:
    """For logo registrations, find a non-logo entry with the same cleaned
    name and overlapping state association and record its slug. Purely a
    navigational hint — never used to merge records."""
    by_clean_name: dict[str, list[dict]] = {}
    for item in items:
        if not item["isLogoRegistration"]:
            key = collapse_ws(item["name"]).lower()
            by_clean_name.setdefault(key, []).append(item)

    for item in items:
        if not item["isLogoRegistration"]:
            continue
        key = logo_base_name(item["name"]).lower()
        for candidate in by_clean_name.get(key, []):
            if set(candidate["states"]) & set(item["states"]) or (
                not candidate["states"] and not item["states"]
            ):
                item["possibleBaseEntrySlug"] = candidate["slug"]
                break


def finalize_quality(items: list[dict]) -> dict:
    review_items = []
    note_counts: dict[str, int] = {}
    for item in items:
        notes = item["dataQuality"]["notes"]
        item["dataQuality"]["requiresReview"] = bool(notes)
        for note in notes:
            key = note.split(":", 1)[0]
            note_counts[key] = note_counts.get(key, 0) + 1
        if notes:
            review_items.append(
                {
                    "id": item["id"],
                    "slug": item["slug"],
                    "serialNumber": item["serialNumber"],
                    "name": item["name"],
                    "sourcePage": item["source"]["page"],
                    "notes": notes,
                }
            )
    return {
        "generatedOn": date.today().isoformat(),
        "totalItems": len(items),
        "itemsRequiringReview": len(review_items),
        "noteCounts": dict(sorted(note_counts.items())),
        "items": review_items,
    }


CSV_COLUMNS = [
    "id",
    "serialNumber",
    "slug",
    "name",
    "applicationNumberRaw",
    "applicationNumbers",
    "status",
    "filingDateRaw",
    "filingDates",
    "primaryFilingDate",
    "categoryRaw",
    "category",
    "stateRaw",
    "states",
    "scope",
    "isLogoRegistration",
    "possibleBaseEntrySlug",
    "sourcePage",
    "requiresReview",
]


def write_csv(items: list[dict]) -> None:
    with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(CSV_COLUMNS)
        for it in items:
            writer.writerow(
                [
                    it["id"],
                    it["serialNumber"],
                    it["slug"],
                    it["name"],
                    it["applicationNumberRaw"],
                    "; ".join(it["applicationNumbers"]),
                    it["status"],
                    collapse_ws(it["filingDateRaw"]),
                    "; ".join(it["filingDates"]),
                    it["primaryFilingDate"] or "",
                    it["categoryRaw"],
                    it["category"],
                    collapse_ws(it["stateRaw"]),
                    "; ".join(it["states"]),
                    it["scope"],
                    "true" if it["isLogoRegistration"] else "false",
                    it["possibleBaseEntrySlug"] or "",
                    it["source"]["page"],
                    "true" if it["dataQuality"]["requiresReview"] else "false",
                ]
            )


def main() -> None:
    if not EXTRACTED.exists():
        sys.exit(f"{EXTRACTED} not found — run scripts/extract_pdf.py first.")

    rows = list(csv.DictReader(open(EXTRACTED, encoding="utf-8")))
    corrections = load_corrections()
    rows = apply_corrections(rows, corrections)

    items = [build_item(row) for row in rows]
    assign_ids_and_slugs(items)
    link_logo_entries(items)
    quality = finalize_quality(items)

    assert len(items) == len(rows), "row count must be preserved"

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "source": {
            "title": SOURCE_TITLE,
            "snapshotDate": SNAPSHOT_DATE,
            "rowCount": len(items),
        },
        "correctionsApplied": len(corrections),
        "items": items,
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    write_csv(items)
    OUT_QUALITY.write_text(json.dumps(quality, indent=2, ensure_ascii=False) + "\n")

    print(f"Normalized {len(items)} items -> {OUT_JSON.relative_to(ROOT)}")
    print(f"Applied {len(corrections)} manual correction(s)")
    print(
        f"{quality['itemsRequiringReview']} item(s) flagged for review "
        f"({quality['noteCounts']}) -> {OUT_QUALITY.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
