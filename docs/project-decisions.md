# Project decisions log

Chronological record of non-obvious decisions and their reasoning.

## 2026-08-06 — initial build

1. **Source located on IP India.** The user-described PDF ("Details of GI
   Applications Registered as on December 31, 2025") was found linked from
   IP India's official Part A register page (labelled "State wise
   Registered GI of India"). Its internal title matches exactly; 684 rows,
   12 pages. Provenance + SHA-256 recorded in `data/raw/`.
2. **PDF not committed.** IP India states no explicit reuse terms, so the
   binary is git-ignored; `data/raw/README.md` documents how to obtain and
   verify it. The extracted **facts** are not copyrightable and the
   normalized dataset is published.
3. **Table extraction over text parsing.** pdfplumber's ruled-table
   extraction returns clean 7-column rows with multi-line cells intact —
   far more reliable than reassembling text lines. All 684 rows extracted
   with zero drops.
4. **IDs from application numbers, not serials.** `gi-<first app number>`:
   serial numbers renumber with every snapshot; application numbers are
   stable registry identity. Collision path defined (suffix `-sl<serial>`),
   currently unused.
5. **Slug collisions get `-a<app no>` suffixes.** Three Bihar craft names
   appear twice (2006 and 2015 filings, different app numbers). Kept as
   separate records per the no-merge rule; later record's slug carries the
   app-number suffix.
6. **Unparseable dates are flagged, not guessed.** Two registry artifacts:
   "03.012.2024" (Surat Cut Diamond) and "27.02.2027" (Uttarakhand Bedu —
   impossible for a 2025 snapshot). Both left unparsed, shown as printed
   with a data note. No correction entered because the true value is not
   knowable from the source.
7. **Pre-2020 UT names map to the merged UT.** "Dadara & Nagar Haveli" and
   "Daman Diu" (one multi-state row) both normalize to "Dadra and Nagar
   Haveli and Daman and Diu".
8. **State-count rule.** Multi-state entries count once per associated
   state; the rule is stated on every surface showing counts, and one
   reusable `countByState` function feeds map, state index, and stats
   (verified against the Python-generated stats.json by unit test).
9. **Logo registrations kept separate, linked.** Detected via the word
   "Logo" in the name (32 entries); a `possibleBaseEntrySlug` links to a
   same-name non-logo entry when one exists (25 of 32). Presented as an
   "apparent" relationship, never merged.
10. **Map data: DataMeet (CC BY 4.0) over alternatives.** The first
    candidate repo (india-maps-data) has **no license** — rejected.
    Natural Earth is public domain but draws de-facto Kashmir boundaries.
    DataMeet's Census-based file has a clear CC BY 4.0 grant, includes
    Telangana, and matches Indian-audience expectations. Limitations
    (no Ladakh polygon; pre-merge DNH/Daman-Diu) documented rather than
    hand-edited — no boundary fabrication.
11. **Vitest 3 instead of 4.** vitest@4's rolldown dependency crashes the
    installed npm (10.9.2) resolver ("Cannot read properties of null
    (reading 'edgesOut')"). Pinned `vitest@^3.2.4`.
12. **Linting kept proportionate.** Prettier (with prettier-plugin-astro)
    for formatting + `astro check` for type-level linting. A full
    ESLint setup was judged heavier than the project warrants; revisit if
    contributor volume grows.
13. **No Playwright.** Key flows (homepage, explore search/filters, state/
    GI/map pages, base-path links) were verified in a real browser during
    development, and `scripts/check_dist.mjs` mechanically audits every
    built link + page count on each build. Browser-test infra would have
    outweighed the site itself; revisit post-launch.
14. **Search index served as a build endpoint** (`/search-index.json`)
    rather than a duplicated public file, so it can never drift from the
    dataset. Same for the data downloads (`/data/*.json|csv`).
15. **Downloads always serve the full dataset** even when the site is
    built in sample mode (`GI_DATA=sample`), so a debugging build can
    never publish a shrunken dataset.

## Unresolved / watch list

- Two malformed filing dates (see #6) await confirmation against a future
  registry snapshot.
- The Ladakh/J&K combined map polygon should be revisited if DataMeet (or
  another clearly licensed source) publishes post-2019 boundaries.
- Bihar duplicate pairs (#5): if a future snapshot marks them as logo
  registrations, add the relationship then — not before.
- `robots.txt` and canonical URLs embed the placeholder username until
  `src/config.ts` is edited (documented in README).
