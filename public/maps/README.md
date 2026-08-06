# Map boundary data — provenance

## india-states.geojson

| Field           | Value                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contents        | State and union-territory boundaries of India (36 features, `ST_NM` name property)                                                                                |
| Source          | [DataMeet India community maps](https://github.com/datameet/maps), file `docs/data/geojson/states.geojson` (Census of India–based boundaries)                     |
| License         | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — attribution: “India state boundaries by [DataMeet India community](http://datameet.org/) (CC BY 4.0)” |
| Downloaded      | 2026-08-06                                                                                                                                                        |
| Transformations | Simplified with mapshaper (`-simplify visvalingam 4% keep-shapes -clean -o precision=0.001`), reducing 15.7 MB → ~340 KB. Geometry only; no properties changed.   |

## Known limitations (documented, not corrected)

- The file predates the 2019 bifurcation of Jammu & Kashmir: there is **no
  separate Ladakh polygon**. The atlas shades the combined former-state
  polygon with the combined entry count of Jammu and Kashmir + Ladakh, and
  links to both state pages. No boundary was invented.
- "Dadara & Nagar Havelli" and "Daman & Diu" appear as two pre-2020
  polygons; both are treated as the merged union territory.
- Boundaries are simplified and illustrative. They are not authoritative
  representations of India's external or internal borders and do not depict
  the legally defined production area of any Geographical Indication.

See also `docs/map-data.md` in the repository root.
