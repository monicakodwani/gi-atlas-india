# Raw source data

## Primary source

**File:** `gi-applications-registered-2025-12-31.pdf` _(not committed — see
"Redistribution" below)_

| Field                       | Value                                                                                                                                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document title (internal)   | Details of GI Applications Registered as on December 31, 2025                                                                                                                                                                                                                               |
| Publisher                   | Geographical Indications Registry, Intellectual Property India (Government of India)                                                                                                                                                                                                        |
| Found on                    | [Part A – Register – List of registered GI of India](https://ipindia.gov.in/geographical-indications-track-application-list-of-registered-geographical-indications-and-authorised-users-part-a-register-list-of-registered-gi-of-india) (link labelled "State wise Registered GI of India") |
| Direct URL at download time | `https://ipindia.gov.in/storage/uploads/docs-operator/0dfdca05-ef05-4e45-bf5b-68b5eb5d8507.pdf`                                                                                                                                                                                             |
| Downloaded                  | 2026-08-06                                                                                                                                                                                                                                                                                  |
| Size                        | 193,497 bytes                                                                                                                                                                                                                                                                               |
| SHA-256                     | `e401f55dc35b29f88f2b984417fdaebd1dcbfe89b93486bd6c6885987d4f50fa`                                                                                                                                                                                                                          |
| Pages                       | 12                                                                                                                                                                                                                                                                                          |
| Rows                        | 684 numbered entries (`Sl.No.` 1–684)                                                                                                                                                                                                                                                       |
| Columns                     | Sl.No. · App.No. · Geographical Indications · Status · Date of Filing · Goods · State                                                                                                                                                                                                       |
| Ordering                    | Grouped alphabetically by State; multi-state entries appear under `India (State A, State B, …)`                                                                                                                                                                                             |

## Redistribution

The PDF itself is **git-ignored** and not redistributed through this
repository, because the reuse terms of IP India publications are not
explicitly stated on the source page. To reproduce the pipeline, download the
document from the official page above and save it at:

```
data/raw/gi-applications-registered-2025-12-31.pdf
```

Verify the checksum before extraction:

```bash
shasum -a 256 data/raw/gi-applications-registered-2025-12-31.pdf
```

If IP India replaces the file at that URL with a newer snapshot, the checksum
will differ — that is a data update, not an error. See
`docs/update-process.md`.

## Rules

- Never edit files in this directory.
- Never overwrite the PDF with a different snapshot under the same name —
  add the new snapshot with its own dated filename and update
  `sources.json`.
- All corrections happen downstream in `data/corrections/`, never here.
