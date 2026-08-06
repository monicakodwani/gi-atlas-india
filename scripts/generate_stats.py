#!/usr/bin/env python3
"""Generate dataset statistics used across the site.

Reads   data/normalized/gi-items.json
Writes  data/normalized/stats.json

This is the single source of truth for counts. Counting rule for state
associations: an entry counts once for every state it is associated with,
so multi-state entries appear in each associated state's count and the sum
of state counts exceeds the number of entries. This rule is stated on
every page that shows state counts.

Standard library only.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gi_common import CATEGORY_LABELS, UNION_TERRITORIES, slugify

ROOT = Path(__file__).resolve().parent.parent
IN_JSON = ROOT / "data/normalized/gi-items.json"
OUT_JSON = ROOT / "data/normalized/stats.json"


def main() -> None:
    data = json.loads(IN_JSON.read_text())
    items = data["items"]

    states: dict[str, dict] = {}
    categories: dict[str, dict] = {}
    year_histogram: dict[str, int] = {}
    filing_years: list[int] = []

    for item in items:
        cat = item["category"]
        c = categories.setdefault(
            cat,
            {
                "slug": cat,
                "label": CATEGORY_LABELS.get(cat, cat.title()),
                "count": 0,
                "states": set(),
            },
        )
        c["count"] += 1
        for state in item["states"]:
            c["states"].add(state)
            s = states.setdefault(
                state,
                {
                    "name": state,
                    "slug": slugify(state),
                    "isUnionTerritory": state in UNION_TERRITORIES,
                    "count": 0,
                    "multiStateCount": 0,
                    "categories": {},
                    "minFilingYear": None,
                    "maxFilingYear": None,
                },
            )
            s["count"] += 1
            if item["scope"] == "multi-state":
                s["multiStateCount"] += 1
            s["categories"][cat] = s["categories"].get(cat, 0) + 1
            for iso in item["filingDates"]:
                year = int(iso[:4])
                if s["minFilingYear"] is None or year < s["minFilingYear"]:
                    s["minFilingYear"] = year
                if s["maxFilingYear"] is None or year > s["maxFilingYear"]:
                    s["maxFilingYear"] = year

        for iso in item["filingDates"]:
            year = int(iso[:4])
            filing_years.append(year)
            year_histogram[str(year)] = year_histogram.get(str(year), 0) + 1

    for c in categories.values():
        c["statesRepresented"] = len(c["states"])
        del c["states"]

    stats = {
        "snapshotDate": data["source"]["snapshotDate"],
        "sourceTitle": data["source"]["title"],
        "totalItems": len(items),
        "totalStates": len(states),
        "totalUnionTerritories": sum(
            1 for s in states.values() if s["isUnionTerritory"]
        ),
        "totalCategories": len(categories),
        "multiStateItems": sum(1 for i in items if i["scope"] == "multi-state"),
        "logoRegistrations": sum(1 for i in items if i["isLogoRegistration"]),
        "itemsRequiringReview": sum(
            1 for i in items if i["dataQuality"]["requiresReview"]
        ),
        "earliestFilingYear": min(filing_years) if filing_years else None,
        "latestFilingYear": max(filing_years) if filing_years else None,
        "filingYearHistogram": dict(sorted(year_histogram.items())),
        "categories": sorted(
            categories.values(), key=lambda c: -c["count"]
        ),
        "states": sorted(states.values(), key=lambda s: s["name"]),
        "countingRule": (
            "An entry counts once for every state it is associated with; "
            "multi-state entries therefore appear in the count of each "
            "associated state."
        ),
    }

    OUT_JSON.write_text(json.dumps(stats, indent=2, ensure_ascii=False) + "\n")
    print(
        f"Stats: {stats['totalItems']} items, {stats['totalStates']} "
        f"states/UTs, {stats['totalCategories']} categories, "
        f"filing years {stats['earliestFilingYear']}–{stats['latestFilingYear']} "
        f"-> {OUT_JSON.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
