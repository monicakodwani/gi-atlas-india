# GI Atlas of India

**An independent atlas of India's registered Geographical Indications.**

A statically generated, searchable reference presenting every entry in the
official list _Details of GI Applications Registered as on December 31,
2025_ (Geographical Indications Registry, IP India) — 684 entries across 34
states and union territories, browsable by state, category, filing year,
and curated collections, with an interactive state map and downloadable
open data.

> GI Atlas of India is an independent educational project and is not
> affiliated with or endorsed by the Geographical Indications Registry,
> IP India, or the Government of India. Official records should be
> consulted for legal, regulatory, or commercial use.
> **Registry data current through: December 31, 2025.**

_(Screenshots: add after first deployment — homepage, explore, map, GI page.)_

## Technology

Astro 7 (static output) · TypeScript · Tailwind CSS 4 · React islands
(explore + map only) · Fuse.js search · Leaflet · Python 3 + pdfplumber
pipeline · Vitest + unittest · GitHub Actions → GitHub Pages.

## Local setup

```bash
git clone https://github.com/monicakodwani/gi-atlas-india.git
cd gi-atlas-india
npm install
npm run dev          # http://localhost:4321/gi-atlas-india/
```

The normalized dataset is committed, so the site builds without Python.
To re-run the data pipeline you additionally need:

```bash
python3 -m venv .venv
.venv/bin/pip install pdfplumber
# plus the source PDF — see data/raw/README.md (not redistributed here)
```

## Commands

| Command                           | Does                                               |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Dev server (base path `/gi-atlas-india/`)          |
| `npm run build`                   | Production build to `dist/`                        |
| `npm run preview`                 | Serve the production build                         |
| `npm run check`                   | Astro + TypeScript checks                          |
| `npm test` / `npm run test:py`    | TS unit tests / Python pipeline tests              |
| `npm run lint` / `npm run format` | Prettier check / write                             |
| `npm run data:extract`            | PDF → `data/extracted/` (needs venv + PDF)         |
| `npm run data:normalize`          | Extracted → `data/normalized/` (+ corrections)     |
| `npm run data:stats`              | Generate `stats.json`                              |
| `npm run data:validate`           | Validate dataset; fails build on structural errors |
| `npm run data:all`                | The four steps above in order                      |
| `npm run check:dist`              | Post-build page-count + base-path link audit       |
| `GI_DATA=sample npm run build`    | Build against the 30-record dev sample             |

## Data pipeline

```
data/raw/          source PDF + provenance (PDF git-ignored, checksummed)
   │  scripts/extract_pdf.py        (pdfplumber, verbatim, never edited)
data/extracted/    gi-registry-extracted.csv + extraction metadata
   │  scripts/normalize_data.py     (+ data/corrections/manual-corrections.json)
data/normalized/   gi-items.json/csv · stats.json · data-quality-report.json
   │                                 · validation-report.md
src/data/          typed loaders → every page, the search index, downloads
```

Principles: raw values preserved on every record; no row dropped or merged;
uncertain values flagged, never guessed; corrections documented and
verified against the raw value before applying. See
[docs/data-dictionary.md](docs/data-dictionary.md) and the site's
Methodology page.

## Deployment to GitHub Pages

Short version (full guide: [docs/deployment.md](docs/deployment.md)):

1. The GitHub username is configured in `src/config.ts` as
   `GITHUB_USERNAME = 'monicakodwani'`.
2. Create an **empty** GitHub repository named `gi-atlas-india` (no README
   or license — they exist locally). Then:

   ```bash
   git branch -M main
   git remote add origin https://github.com/monicakodwani/gi-atlas-india.git
   git push -u origin main
   ```

3. Repository **Settings → Pages → Source: "GitHub Actions"**.
4. The **Deploy to GitHub Pages** workflow runs on every push to `main`
   (or manually via Actions → Run workflow). It validates the dataset,
   builds, and deploys.
5. The workflow replaces the built pages with notes that lead to atpause.org.
   To publish the site itself from a fork, remove that step from
   `.github/workflows/deploy.yml`.

A custom domain can be added later without code changes beyond a base-path
switch — see the deployment guide.

## Project structure

```
├── .github/            deploy workflow, issue + PR templates
├── data/
│   ├── raw/            source PDF (ignored) + provenance + sources.json
│   ├── extracted/      verbatim extraction (never edited)
│   ├── normalized/     dataset, stats, quality + validation reports
│   ├── corrections/    documented manual corrections
│   └── enrichment/     editorial profiles (hand-written only)
├── docs/               data dictionary, editorial guide, map data,
│                       deployment, update process, decisions log,
│                       manual review checklist
├── public/maps/        state boundaries GeoJSON + license/provenance
├── scripts/            extract / normalize / validate / stats / sample /
│                       check_dist
├── look/               how the atlas is dressed on atpause.org
├── stories/            the stories shown on atpause.org
├── src/
│   ├── components/     Astro components + React islands (explore, map)
│   ├── data/           typed loaders, collections
│   ├── layouts/ lib/ pages/ styles/
└── tests/              vitest (TS) + unittest (Python)
```

## Where it is shown

The atlas is at https://atpause.org/atlases/gi-india/, with a look and stories of
its own. Building this project alone gives the plain version, without them. The
old address, monicakodwani.com/gi-atlas-india/, only sends people to PAUSE
(`scripts/leave_forwarding.mjs`).

- `look/look.mjs` changes the built pages. `things.mjs` holds the pictures
  drawn in tied dots and decides which one an entry gets, `inside.mjs` puts
  pictures and stories on the pages, and `files/` has the stylesheet, scripts
  and fonts.
- `stories/stories.mjs` holds the stories, by the entry's address. Each names
  its source. Read the source again before writing any number.

## Source data policy

- The registry PDF is the single source for registry facts; it is
  checksummed, its origin documented, and it is **not** redistributed
  (no explicit reuse terms from IP India) — see `data/raw/README.md`.
- Filing dates are labelled as filing dates, never registration dates.
- Apparent duplicates and logo registrations remain separate records, as
  in the source.

## Image policy

Only images with complete, verified attribution (creator, source, license,
license URL, alt text) are displayed. No scraping, no AI-generated imagery
as documentary depiction. At launch the site ships with none.

## Licensing

MIT (code) · CC0 (normalized dataset compilation) · CC BY 4.0 (editorial
text, when present) · CC BY 4.0 DataMeet boundaries (map) · OFL 1.1
(typefaces). Details in [LICENSE](LICENSE) and the site's Sources page.

## Contributing

Corrections, editorial profiles, licensed images, and collections are
welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and the issue templates.
