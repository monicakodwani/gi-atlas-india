# Map data

## Source

The state-level map uses **DataMeet India community maps**
(https://github.com/datameet/maps), specifically
`docs/data/geojson/states.geojson`, which is based on Census of India
boundaries and includes Telangana.

- **License:** CC BY 4.0. The DataMeet README states: "Unless explicitly
  stated, all datasets in this repository is shared under CC BY 4.0 license."
- **Attribution used on the site:** "India state boundaries by DataMeet
  India community (CC BY 4.0)" — shown in the map's attribution control and
  on the Sources page.
- **Downloaded:** 2026-08-06 from
  `https://raw.githubusercontent.com/datameet/maps/master/docs/data/geojson/states.geojson`
- **Original size:** 15,744,203 bytes, 36 features, property `ST_NM`.

## Transformations

One transformation was applied, reproducible with mapshaper:

```bash
npx mapshaper states.geojson \
  -simplify visvalingam 4% keep-shapes -clean \
  -o precision=0.001 format=geojson public/maps/india-states.geojson
```

Result: ~340 KB. Properties are untouched; geometry is simplified for web
delivery. Six slivers removed by `-clean`.

## Name join

Feature `ST_NM` values are joined to the atlas's canonical state names in
`src/components/map/MapApp.tsx` via an explicit alias table (e.g.
"Arunanchal Pradesh" → "Arunachal Pradesh", "NCT of Delhi" → "Delhi",
"Andaman & Nicobar Island" → "Andaman and Nicobar Islands"). The table is
exhaustive — an unmatched feature name is a build-visible bug, not silently
dropped.

## Known limitations

1. **No Ladakh polygon.** The boundary file predates the 2019 J&K
   bifurcation. The combined former-state polygon is shaded with the summed
   count of Jammu and Kashmir + Ladakh and links to both state pages. We do
   not fabricate a Ladakh boundary.
2. **Pre-merge UTs.** "Dadara & Nagar Havelli" and "Daman & Diu" are two
   polygons; both are treated as the merged UT "Dadra and Nagar Haveli and
   Daman and Diu".
3. **Illustrative only.** Boundaries are simplified and are not
   authoritative representations of India's borders; they do not depict the
   legally defined production area of any GI. The map shows _state
   associations from the registry_, nothing more precise.
4. Chandigarh and Lakshadweep have no associated registry entries and render
   with the zero-count style.

## Updating

To refresh the boundary file: re-download from the DataMeet repository,
re-run the mapshaper command above, update the download date here and in
`public/maps/README.md`, and re-check the name join table.
