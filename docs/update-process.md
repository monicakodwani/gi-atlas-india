# Updating the source data

When IP India publishes a newer "Details of GI Applications Registered as
on …" list:

1. **Download** the new PDF from the official Part A register page
   (see `data/raw/README.md`). Save it with a dated name:
   `data/raw/gi-applications-registered-<YYYY-MM-DD>.pdf`.
   **Never overwrite the previous snapshot's file.**
2. **Record provenance**: add/replace the `primary` block in
   `data/raw/sources.json` (URL, download date, SHA-256 via
   `shasum -a 256 <file>`, size, pages) and update `data/raw/README.md`.
3. **Point the pipeline at it**: update `PDF_PATH` in
   `scripts/extract_pdf.py` and the snapshot constants in
   `scripts/gi_common.py` (`SNAPSHOT_DATE`, `SOURCE_TITLE`) and
   `src/config.ts` (`SNAPSHOT_DATE`, `SNAPSHOT_LABEL`, `SOURCE_TITLE`).
4. **Run the pipeline** (in the venv):

   ```bash
   .venv/bin/python scripts/extract_pdf.py
   python3 scripts/normalize_data.py
   python3 scripts/generate_stats.py
   python3 scripts/validate_data.py
   python3 scripts/make_sample.py   # update sample slugs if any vanished
   ```

5. **Review the diff** of `data/extracted/` and `data/normalized/` —
   new rows should appear as additions; existing IDs (`gi-<app no>`) should
   be stable. Investigate any ID that disappears.
6. **Re-check corrections**: every entry in
   `data/corrections/manual-corrections.json` is verified against the new
   raw values; the pipeline fails loudly if a correction no longer matches
   (the registry may have fixed it upstream — then delete the correction).
7. **Review new quality flags** in
   `data/normalized/data-quality-report.json`; extend the normalization
   maps in `scripts/gi_common.py` if new state/category spellings appear
   (add tests).
8. **Run the full gate**:

   ```bash
   npm run test:py && npm test && npm run check && npm run build && npm run check:dist
   ```

9. Commit, push to `main` — the Pages workflow redeploys automatically.
