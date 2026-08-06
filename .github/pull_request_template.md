## What does this change?

<!-- Short description. Link related issues. -->

## Type

- [ ] Data correction (entry added to `data/corrections/manual-corrections.json` with reason + source page — raw extraction untouched)
- [ ] Editorial profile (sources cited; `docs/editorial-guide.md` followed)
- [ ] Image (complete license + attribution fields; `verified: true` only after personal verification)
- [ ] Collection
- [ ] Code / site
- [ ] Documentation

## Checks

- [ ] `npm run data:validate` passes
- [ ] `npm test` and `npm run test:py` pass
- [ ] `npm run build && npm run check:dist` passes
- [ ] No registry-derived value was edited outside the corrections file
- [ ] No editorial text without a citable source
