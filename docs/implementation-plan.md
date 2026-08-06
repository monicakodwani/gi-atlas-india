# Implementation Plan — GI Atlas of India

A standalone, statically generated atlas of India's registered Geographical
Indications, built from the official GI Registry list **"Details of GI
Applications Registered as on December 31, 2025"**.

## Source located

- Official page: IP India → Geographical Indications → *Part A – Register –
  List of registered GI of India*
  (https://ipindia.gov.in/geographical-indications-track-application-list-of-registered-geographical-indications-and-authorised-users-part-a-register-list-of-registered-gi-of-india)
- PDF (12 pages, 684 rows): linked from that page under the label
  "State wise Registered GI of India"; internal title is
  *Details of GI Applications Registered as on December 31, 2025*.
- Columns: `Sl.No. | App.No. | Geographical Indications | Status | Date of
  Filing | Goods | State`, grouped alphabetically by state, with multi-state
  entries listed under `India (State A, State B, …)`.

## Stack

- Astro 7 (static output) + TypeScript strict
- Tailwind CSS 4 (Vite plugin, CSS-first tokens)
- React islands only for: explore search/filters, header search, map
- Fuse.js for client-side search
- Leaflet (no raster tiles; state polygons only) for the map
- Python 3 + pdfplumber for the extraction pipeline
- Vitest (TS unit tests) + `unittest` (pipeline tests)
- GitHub Actions → GitHub Pages

## Phases

0. Safety + init — new sibling dir `gi-atlas-india`, fresh git repo ✔
1. Foundation — Astro scaffold, Tailwind tokens, layouts, deploy workflow
2. Data pipeline — extract → normalize (+corrections) → validate → stats
3. Sample-first UI — build all pages against a ~30-row representative sample
4. Full catalog — all 684 rows, every GI/state/category page, search index
5. Map — openly licensed state GeoJSON, choropleth by GI count, text fallback
6. Editorial layer — enrichment schema, curated collections (metadata-driven)
7. Quality — tests, astro check, production build, base-path link audit
8. Docs + handoff — README, deployment guide, GitHub commands

## Planned structure

```
gi-atlas-india/
├── .github/                # deploy workflow, issue + PR templates
├── data/
│   ├── raw/                # source PDF + provenance metadata (PDF gitignored)
│   ├── extracted/          # verbatim extraction (never edited)
│   ├── normalized/         # gi-items.json/csv, stats.json, quality report
│   ├── corrections/        # manual-corrections.json (documented fixes)
│   └── enrichment/         # editorial profiles (separate from registry data)
├── docs/                   # methodology, data dictionary, guides, decisions
├── public/
│   ├── data/               # downloadable dataset + search index
│   └── maps/               # state boundaries GeoJSON (+license notes)
├── scripts/                # extract_pdf.py, normalize_data.py, validate_data.py,
│                           # generate_stats.py, make_sample.py
├── src/
│   ├── components/         # Astro components + React islands
│   ├── data/               # typed loaders over data/normalized
│   ├── layouts/            # Base layout, header, footer
│   ├── lib/                # url/base-path helpers, formatting, counts
│   ├── pages/              # all routes
│   └── styles/             # global.css with design tokens
├── tests/                  # vitest (TS) + unittest (Python pipeline)
└── astro.config.mjs        # site/base configured for GitHub Pages
```

## Key decisions (log kept in docs/project-decisions.md)

- IDs derive from application numbers (stable across snapshots), not names.
- Logo registrations stay as their own records with a relationship field.
- Multi-state rows count once per associated state; the counting method is
  stated wherever counts appear.
- The raw PDF is not committed (redistribution status unclear); provenance +
  checksum are committed and the download is scripted.
