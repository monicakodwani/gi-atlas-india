# Contributing

Thank you for helping make the atlas more accurate and richer. Three rules
govern everything:

1. **Registry data is sacrosanct.** Raw extractions are never edited;
   fixes go through `data/corrections/manual-corrections.json` with a
   reason and source page, and are applied by the pipeline.
2. **No unsourced editorial content.** Profiles, images, and collections
   follow [docs/editorial-guide.md](docs/editorial-guide.md).
3. **Every change keeps the gate green** (see below).

## Setup

```bash
npm install
python3 -m venv .venv && .venv/bin/pip install pdfplumber   # pipeline only
```

The normalized dataset is committed, so you only need the Python venv (and
the source PDF — see `data/raw/README.md`) when re-running extraction.

## The quality gate

```bash
npm run test:py        # pipeline unit tests
npm test               # TS unit tests
npm run data:validate  # dataset validation (stdlib Python)
npm run check          # astro + TypeScript checks
npm run build          # production build
npm run check:dist     # page counts + base-path link audit
npm run lint           # prettier check
```

## Ways to contribute

- **Data corrections** — open a "Report a data error" issue, or PR a
  correction entry directly.
- **Editorial profiles** — the most valuable contribution; see the guide.
- **Images** — only with complete, personally verified licensing.
- **Collections** — propose via issue first.
- **Code** — match the existing style (Prettier enforces formatting); keep
  dependencies minimal; every internal link goes through the `pageUrl` /
  `withBase` helpers so the GitHub Pages base path keeps working.

## Commit style

Present-tense, imperative subject lines ("Add Kota Doria profile"), with a
body explaining _why_ when it isn't obvious.
