# Data dictionary

Reference for `data/normalized/gi-items.json` (canonical) and
`data/normalized/gi-items.csv` (flattened). Produced by
`scripts/normalize_data.py`; validated by `scripts/validate_data.py`.

## File shape (JSON)

```jsonc
{
  "source": { "title": "...", "snapshotDate": "2025-12-31", "rowCount": 684 },
  "correctionsApplied": 0,
  "items": [{/* record, see below */}],
}
```

## Record fields

| Field                         | Type           | Kind               | Description                                                                                                                                                                                                                       |
| ----------------------------- | -------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                          | string         | derived            | Stable identifier, `gi-` + first application number zero-padded to 4 (`gi-0007`). Application numbers are stable across registry snapshots, unlike serial numbers. Collisions (none at present) would get a `-sl<serial>` suffix. |
| `serialNumber`                | string         | official           | `Sl.No.` as printed (1–684 in this snapshot). Snapshot-specific — do not use as a long-term key.                                                                                                                                  |
| `slug`                        | string         | derived            | URL slug from the name; when names repeat, the later record gets `-a<first app number>` appended (e.g. `sikki-grass-products-of-bihar-a536`).                                                                                     |
| `name`                        | string         | derived            | Name with internal line breaks collapsed to spaces. Never otherwise altered.                                                                                                                                                      |
| `nameRaw`                     | string         | official           | Name exactly as extracted, including line breaks.                                                                                                                                                                                 |
| `applicationNumberRaw`        | string         | official           | `App.No.` cell as printed (may contain `&`, commas).                                                                                                                                                                              |
| `applicationNumbers`          | string[]       | derived            | Individual application numbers split from the raw cell. **Strings**, never integers.                                                                                                                                              |
| `statusRaw` / `status`        | string         | official / derived | Status as printed / lowercased (`registered` for all rows in this snapshot).                                                                                                                                                      |
| `filingDateRaw`               | string         | official           | Date cell as printed (may contain two dates, line breaks, `&`, or malformed values).                                                                                                                                              |
| `filingDates`                 | string[]       | derived            | ISO `YYYY-MM-DD` dates parsed from the raw cell, in listed order. Unparseable tokens are **omitted here and flagged** in `dataQuality.notes` — never guessed.                                                                     |
| `primaryFilingDate`           | string \| null | derived            | First listed parsed date. Null when nothing parsed.                                                                                                                                                                               |
| `categoryRaw`                 | string         | official           | `Goods` value as printed (`Agricultural`, `Agriculture`, `Food Stuff`, `Food stuff`, …).                                                                                                                                          |
| `category`                    | string         | derived            | Normalized category slug: `agricultural`, `handicraft`, `food-stuff`, `manufactured`, `natural` (or `other` + flag if unmapped).                                                                                                  |
| `stateRaw`                    | string         | official           | `State` cell as printed, including `India (…)` multi-state forms.                                                                                                                                                                 |
| `states`                      | string[]       | derived            | Canonical state/UT names parsed from the cell (see methodology for the alias rules).                                                                                                                                              |
| `scope`                       | string         | derived            | `single-state` or `multi-state` (`India (…)` rows).                                                                                                                                                                               |
| `isLogoRegistration`          | boolean        | inferred           | True when the registered name contains the word "Logo".                                                                                                                                                                           |
| `possibleBaseEntrySlug`       | string \| null | inferred           | For logo registrations: slug of a non-logo entry with the same cleaned name and overlapping state. Navigational hint only — records are never merged.                                                                             |
| `source.title`                | string         | provenance         | Source document title.                                                                                                                                                                                                            |
| `source.snapshotDate`         | string         | provenance         | `2025-12-31`.                                                                                                                                                                                                                     |
| `source.page`                 | number         | provenance         | PDF page the row was extracted from.                                                                                                                                                                                              |
| `dataQuality.requiresReview`  | boolean        | pipeline           | True when any note exists.                                                                                                                                                                                                        |
| `dataQuality.notes`           | string[]       | pipeline           | Machine-readable flags, e.g. `unparseable-filing-date:03.012.2024`, `slug-collision-with-serial:97`.                                                                                                                              |
| `dataQuality.correctedFields` | string[]       | pipeline           | Fields changed by documented manual corrections.                                                                                                                                                                                  |
| `enrichment.status`           | string         | editorial          | Always `not-started` in the normalized data; real editorial state lives in `data/enrichment/profiles/`.                                                                                                                           |

## CSV flattening

`gi-items.csv` carries one row per record with list fields joined by `"; "`
and booleans as `true`/`false`. Raw multi-line cells have line breaks
collapsed to spaces; consult the JSON for byte-exact raw values.

## Kinds

- **official** — verbatim registry content (never edited; corrections are
  applied only via `data/corrections/manual-corrections.json` and logged).
- **derived** — deterministic transformation of official content.
- **inferred** — heuristic, labelled as such in the UI.
- **provenance / pipeline / editorial** — bookkeeping layers.
