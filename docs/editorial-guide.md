# Editorial guide

How to add a researched profile for a GI entry. Editorial content is the
only hand-written layer of the site and it must never blur into the
registry data.

## Ground rules

1. **No invention.** No unsourced histories, production methods, artisan
   communities, districts, or coordinates. If you cannot cite it, do not
   write it.
2. **Cite everything.** Every profile needs at least one verifiable source
   (book, journal, government publication, reputable press, museum). Record
   the access date.
3. **Modest tone.** Descriptive, not promotional. No "exquisite",
   "world-famous", no buying advice.
4. **Images need complete licenses.** See below.

## Adding a profile

1. Find the entry's slug (its URL: `/gi/<slug>/`).
2. Create `data/enrichment/profiles/<slug>.json`:

```jsonc
{
  "giSlug": "chanderi-sarees",
  "editorialStatus": "draft", // not-started | draft | complete
  "shortSummary": "", // 2–4 sentences, cited below
  "alternateNames": [],
  "region": "", // district/region ONLY if a source names it
  "material": "",
  "technique": "",
  "culturalContext": "",
  "productionNotes": "",
  "sources": [{ "title": "", "url": "", "accessed": "YYYY-MM-DD" }],
  "images": [],
  "lastReviewed": "YYYY-MM-DD",
  "reviewerNotes": "",
}
```

3. Set `editorialStatus`:
   - `draft` — text appears on the page, no badge;
   - `complete` — page gets the "Editorial profile" badge. **Validation
     fails if a complete profile has no sources.**
4. Run `npm run data:validate` and open a PR.

## Images

Only add an image if you can fill every field:

```jsonc
{
  "src": "/images/<slug>/<file>", // committed under public/images/
  "creator": "Photographer name",
  "sourceUrl": "https://…",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "alt": "Concrete description of what is pictured",
  "verified": true, // set only after checking the license yourself
}
```

Unverified or incompletely attributed images are never displayed
(enforced in code and in validation). Do not use AI-generated images as
documentary depictions of real crafts or products. Do not hotlink.
