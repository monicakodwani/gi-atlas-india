#!/usr/bin/env python3
"""Extract the GI registry table from the source PDF, verbatim.

Reads   data/raw/gi-applications-registered-2025-12-31.pdf
Writes  data/extracted/gi-registry-extracted.csv

The output preserves cell values exactly as extracted (including internal
line breaks, which are kept as literal newlines inside quoted CSV fields).
No normalization, correction, or filtering happens here beyond dropping
repeated header rows. The extracted CSV is never edited by later stages.

Requires: pdfplumber  (pip install pdfplumber)
"""

from __future__ import annotations

import csv
import hashlib
import json
import sys
from pathlib import Path

try:
    import pdfplumber
except ImportError:  # pragma: no cover
    sys.exit(
        "pdfplumber is required. Create a venv and `pip install pdfplumber` "
        "(see README, section 'Data pipeline')."
    )

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "data/raw/gi-applications-registered-2025-12-31.pdf"
SOURCES_PATH = ROOT / "data/raw/sources.json"
OUT_PATH = ROOT / "data/extracted/gi-registry-extracted.csv"
META_PATH = ROOT / "data/extracted/extraction-metadata.json"

HEADER_CELLS = {"sl.no.", "sl.no", "s.no", "s. no"}
EXPECTED_COLUMNS = 7
FIELDNAMES = [
    "source_page",
    "sl_no",
    "app_no",
    "name",
    "status",
    "date_of_filing",
    "goods",
    "state",
]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    if not PDF_PATH.exists():
        sys.exit(
            f"Source PDF not found at {PDF_PATH}.\n"
            "Download it from the official IP India page documented in "
            "data/raw/README.md and re-run."
        )

    digest = sha256(PDF_PATH)
    expected = json.loads(SOURCES_PATH.read_text())["primary"]["sha256"]
    checksum_matches = digest == expected
    if not checksum_matches:
        print(
            f"WARNING: PDF checksum {digest} does not match the recorded "
            f"checksum in data/raw/sources.json ({expected}).\n"
            "If this is an intentionally updated snapshot, update "
            "data/raw/sources.json; otherwise verify your download.",
            file=sys.stderr,
        )

    rows: list[dict[str, str]] = []
    dropped: list[dict[str, object]] = []
    title_line = ""

    with pdfplumber.open(PDF_PATH) as pdf:
        first_text = pdf.pages[0].extract_text() or ""
        title_line = first_text.splitlines()[0].strip() if first_text else ""

        for page in pdf.pages:
            tables = page.extract_tables()
            for table in tables:
                for raw_row in table:
                    cells = [(c or "").strip() for c in raw_row]
                    if not any(cells):
                        continue
                    first = cells[0].lower().replace(" ", "")
                    if first in HEADER_CELLS or cells[0].lower().startswith("sl.no"):
                        continue
                    if len(cells) != EXPECTED_COLUMNS:
                        dropped.append(
                            {"page": page.page_number, "cells": cells}
                        )
                        continue
                    rows.append(
                        {
                            "source_page": str(page.page_number),
                            "sl_no": cells[0],
                            "app_no": cells[1],
                            "name": cells[2],
                            "status": cells[3],
                            "date_of_filing": cells[4],
                            "goods": cells[5],
                            "state": cells[6],
                        }
                    )

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)

    sl_numbers = [int(r["sl_no"]) for r in rows if r["sl_no"].isdigit()]
    meta = {
        "sourceFile": PDF_PATH.name,
        "sourceSha256": digest,
        "checksumMatchesRecorded": checksum_matches,
        "documentTitleLine": title_line,
        "rowsExtracted": len(rows),
        "rowsDropped": dropped,
        "slNoMin": min(sl_numbers) if sl_numbers else None,
        "slNoMax": max(sl_numbers) if sl_numbers else None,
        "nonNumericSlNo": [r["sl_no"] for r in rows if not r["sl_no"].isdigit()],
    }
    META_PATH.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n")

    print(f"Extracted {len(rows)} rows -> {OUT_PATH.relative_to(ROOT)}")
    print(f"Document title line: {title_line!r}")
    if dropped:
        print(
            f"WARNING: {len(dropped)} table row(s) did not have "
            f"{EXPECTED_COLUMNS} columns and were recorded in "
            f"{META_PATH.name} for review.",
            file=sys.stderr,
        )
    if sl_numbers:
        expected_range = set(range(min(sl_numbers), max(sl_numbers) + 1))
        missing = sorted(expected_range - set(sl_numbers))
        if missing:
            print(f"WARNING: missing Sl.No values: {missing}", file=sys.stderr)


if __name__ == "__main__":
    main()
