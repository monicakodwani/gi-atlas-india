#!/usr/bin/env python3
"""Build the representative development sample (Phase 3 of the build).

Selects ~30 records covering every difficult case in the dataset so the
entire UI can be exercised before the full catalog is imported:
multi-state entries, multiple application numbers, multiple filing dates,
logo registrations, repeated names, multiline names, category variants,
union territories, first and last PDF rows, and flagged records.

Reads   data/normalized/gi-items.json
Writes  data/normalized/sample/gi-items.sample.json

Standard library only.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IN_JSON = ROOT / "data/normalized/gi-items.json"
OUT_JSON = ROOT / "data/normalized/sample/gi-items.sample.json"

# Selected by slug, with the reason each one is in the sample.
SELECTION = {
    "andaman-karen-musley-rice": "first PDF row; union territory; agricultural",
    "nguat-kuk-khawtha-coconut-of-andaman-nicobar": "multiline name with unicode dashes/quotes",
    "nicobari-canoe-hodi-craft-of-andaman-nicobar": "multiline name; handicraft in a UT",
    "darjeeling-tea-word-logo": "combined word & logo registration; two application numbers; app numbers 1 & 2",
    "assam-orthodox": "two application numbers AND two filing dates",
    "mysore-agarbathi": "two app numbers; manufactured category",
    "alphonso": "three application numbers",
    "paithani-sarees-and-fabrics": "two filing dates joined with '&' and newline",
    "kota-doria": "base entry that has a separate logo registration",
    "kota-doria-logo": "logo registration linked to its base entry",
    "mysore-silk-logo": "logo registration (2015 batch)",
    "nilgiri-orthodox-logo": "logo suffix without parentheses; two app numbers; two dates",
    "phulkari": "multi-state entry (Punjab, Haryana & Rajasthan)",
    "basmati": "seven-state entry with slash delimiters and a state typo",
    "warli-painting": "multi-state incl. merged Dadra & Nagar Haveli UT row",
    "araku-valley-arabica-coffee": "multi-state (Andhra Pradesh & Odisha)",
    "dalle-khursani": "multi-state with 'and' joiner",
    "sikki-grass-products-of-bihar": "repeated name — earlier registration (2006)",
    "sikki-grass-products-of-bihar-a536": "repeated name — later registration (2015), slug suffix",
    "surat-cut-diamond": "malformed filing date kept raw and flagged",
    "uttarakhand-bedu-fruit": "impossible future filing date flagged",
    "kancheepuram-silk": "classic handicraft single-state entry",
    "banglar-rasogolla": "Food Stuff category",
    "goan-bebinca": "Food stuff (lowercase raw variant), Goa",
    "kashmir-saffron": "agricultural; Jammu and Kashmir UT",
    "pashmina-wool-of-ladakh": "Ladakh (UT) raw state value",
    "villianur-terracotta-works": "Pondicherry → Puducherry alias",
    "chanderi-sarees": "the data-model reference example",
    "makrana-marble": "Natural category",
    "malda-nistari-silk-yarn": "last PDF row (Sl.No. 684)",
}


def main() -> None:
    data = json.loads(IN_JSON.read_text())
    by_slug = {i["slug"]: i for i in data["items"]}

    missing = [s for s in SELECTION if s not in by_slug]
    if missing:
        raise SystemExit(
            f"Sample slugs not found in dataset (update SELECTION): {missing}"
        )

    items = [by_slug[s] for s in SELECTION]
    payload = {
        "source": data["source"],
        "note": "Representative development sample — see scripts/make_sample.py",
        "sampleReasons": SELECTION,
        "items": items,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    print(f"Sample of {len(items)} records -> {OUT_JSON.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
