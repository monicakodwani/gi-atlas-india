# Manual data review — representative sample

A human reviewer should verify each row below against the source PDF
(`data/raw/gi-applications-registered-2025-12-31.pdf`, page number in the
table). For each field that matches the PDF exactly, tick the box; note any
discrepancy in the last column. If a discrepancy is real, file it in
`data/corrections/manual-corrections.json` — never edit the extracted CSV.

The same 30 records form the development sample
(`scripts/make_sample.py`), chosen to cover every difficult case in the
dataset.

Reviewer: ____________ Date: ____________

| #   | Sl.No. | Page | Entry (slug)                                   | Why it is in the sample                                                       | Name ok | App.No. ok | Date(s) ok | Goods ok | State ok | Notes |
| --- | ------ | ---- | ---------------------------------------------- | ----------------------------------------------------------------------------- | ------- | ---------- | ---------- | -------- | -------- | ----- |
| 1   | 1      | 1    | `andaman-karen-musley-rice`                    | first PDF row; union territory; agricultural                                  | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 2   | 2      | 1    | `nguat-kuk-khawtha-coconut-of-andaman-nicobar` | multiline name with unicode dashes/quotes                                     | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 3   | 3      | 1    | `nicobari-canoe-hodi-craft-of-andaman-nicobar` | multiline name; handicraft in a UT                                            | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 4   | 650    | 11   | `darjeeling-tea-word-logo`                     | combined word & logo registration; two application numbers; app numbers 1 & 2 | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 5   | 47     | 1    | `assam-orthodox`                               | two application numbers AND two filing dates                                  | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 6   | 248    | 5    | `mysore-agarbathi`                             | two app numbers; manufactured category                                        | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 7   | 319    | 6    | `alphonso`                                     | three application numbers                                                     | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 8   | 361    | 7    | `paithani-sarees-and-fabrics`                  | two filing dates joined with '&' and newline                                  | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 9   | 427    | 8    | `kota-doria`                                   | base entry that has a separate logo registration                              | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 10  | 433    | 8    | `kota-doria-logo`                              | logo registration linked to its base entry                                    | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 11  | 246    | 5    | `mysore-silk-logo`                             | logo registration (2015 batch)                                                | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 12  | 449    | 8    | `nilgiri-orthodox-logo`                        | logo suffix without parentheses; two app numbers; two dates                   | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 13  | 170    | 4    | `phulkari`                                     | multi-state entry (Punjab, Haryana & Rajasthan)                               | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 14  | 169    | 3    | `basmati`                                      | seven-state entry with slash delimiters and a state typo                      | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 15  | 168    | 3    | `warli-painting`                               | multi-state incl. merged Dadra & Nagar Haveli UT row                          | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 16  | 172    | 4    | `araku-valley-arabica-coffee`                  | multi-state (Andhra Pradesh & Odisha)                                         | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 17  | 175    | 4    | `dalle-khursani`                               | multi-state with 'and' joiner                                                 | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 18  | 97     | 2    | `sikki-grass-products-of-bihar`                | repeated name — earlier registration (2006)                                   | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 19  | 99     | 2    | `sikki-grass-products-of-bihar-a536`           | repeated name — later registration (2015), slug suffix                        | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 20  | 153    | 3    | `surat-cut-diamond`                            | malformed filing date kept raw and flagged                                    | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 21  | 637    | 11   | `uttarakhand-bedu-fruit`                       | impossible future filing date flagged                                         | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 22  | 481    | 9    | `kancheepuram-silk`                            | classic handicraft single-state entry                                         | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 23  | 662    | 12   | `banglar-rasogolla`                            | Food Stuff category                                                           | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 24  | 123    | 3    | `goan-bebinca`                                 | Food stuff (lowercase raw variant), Goa                                       | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 25  | 181    | 4    | `kashmir-saffron`                              | agricultural; Jammu and Kashmir UT                                            | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 26  | 290    | 6    | `pashmina-wool-of-ladakh`                      | Ladakh (UT) raw state value                                                   | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 27  | 422    | 8    | `villianur-terracotta-works`                   | Pondicherry → Puducherry alias                                                | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 28  | 299    | 6    | `chanderi-sarees`                              | the data-model reference example                                              | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 29  | 444    | 8    | `makrana-marble`                               | Natural category                                                              | ☐       | ☐          | ☐          | ☐        | ☐        |       |
| 30  | 684    | 12   | `malda-nistari-silk-yarn`                      | last PDF row (Sl.No. 684)                                                     | ☐       | ☐          | ☐          | ☐        | ☐        |       |

## Expected values (from the normalized dataset)

For convenience, the normalized interpretation of the trickiest fields:

- **Andaman Karen Musley Rice** (Sl. 1, p. 1) — apps `1055` → ['1055']; dates `2023-02-03`; goods `Agricultural` → `agricultural`; state `Andaman and Nicobar Islands` → ['Andaman and Nicobar Islands'] (single-state)
- **Nguat–Kuk’–‘Khawtha’ Coconut of Andaman & Nicobar** (Sl. 2, p. 1) — apps `1059` → ['1059']; dates `2023-02-20`; goods `Agricultural` → `agricultural`; state `Andaman and Nicobar Islands` → ['Andaman and Nicobar Islands'] (single-state)
- **Nicobari Canoe - Hodi Craft of Andaman & Nicobar** (Sl. 3, p. 1) — apps `998` → ['998']; dates `2022-10-26`; goods `Handicraft` → `handicraft`; state `Andaman and Nicobar Islands` → ['Andaman and Nicobar Islands'] (single-state)
- **Darjeeling Tea (word & Logo)** (Sl. 650, p. 11) — apps `1 & 2` → ['1', '2']; dates `2003-10-27`; goods `Agricultural` → `agricultural`; state `West Bengal` → ['West Bengal'] (single-state); logo registration
- **Assam (Orthodox)** (Sl. 47, p. 1) — apps `115 & 118` → ['115', '118']; dates `2007-11-19 / 2007-11-22`; goods `Agricultural` → `agricultural`; state `Assam` → ['Assam'] (single-state)
- **Mysore Agarbathi** (Sl. 248, p. 5) — apps `13 & 18` → ['13', '18']; dates `2004-08-11 / 2004-11-25`; goods `Manufactured` → `manufactured`; state `Karnataka` → ['Karnataka'] (single-state)
- **Alphonso** (Sl. 319, p. 6) — apps `139, 379 & 497` → ['139', '379', '497']; dates `2008-09-22`; goods `Agricultural` → `agricultural`; state `Maharashtra` → ['Maharashtra'] (single-state)
- **Paithani Sarees And Fabrics** (Sl. 361, p. 7) — apps `150 & 153` → ['150', '153']; dates `2009-01-05 / 2009-02-09`; goods `Handicraft` → `handicraft`; state `Maharashtra` → ['Maharashtra'] (single-state)
- **Kota Doria** (Sl. 427, p. 8) — apps `12` → ['12']; dates `2004-07-22`; goods `Handicraft` → `handicraft`; state `Rajasthan` → ['Rajasthan'] (single-state)
- **Kota Doria (Logo)** (Sl. 433, p. 8) — apps `191` → ['191']; dates `2009-12-10`; goods `Handicraft` → `handicraft`; state `Rajasthan` → ['Rajasthan'] (single-state); logo registration
- **Mysore Silk (Logo)** (Sl. 246, p. 5) — apps `532` → ['532']; dates `2015-08-26`; goods `Handicraft` → `handicraft`; state `Karnataka` → ['Karnataka'] (single-state); logo registration
- **Nilgiri (Orthodox) Logo** (Sl. 449, p. 8) — apps `116 &117` → ['116', '117']; dates `2007-11-19 / 2007-11-22`; goods `Agricultural` → `agricultural`; state `Tamil Nadu` → ['Tamil Nadu'] (single-state); logo registration
- **Phulkari** (Sl. 170, p. 4) — apps `27` → ['27']; dates `2005-03-14`; goods `Handicraft` → `handicraft`; state `India (Punjab, Haryana & Rajasthan)` → ['Punjab', 'Haryana', 'Rajasthan'] (multi-state)
- **Basmati** (Sl. 169, p. 3) — apps `145` → ['145']; dates `2008-11-26`; goods `Agricultural` → `agricultural`; state `India (Punjab / Haryana / Himachal Pradesh / Delhi / Uttarkhand / Uttar Pradesh / Jammu & Kashmir)` → ['Punjab', 'Haryana', 'Himachal Pradesh', 'Delhi', 'Uttarakhand', 'Uttar Pradesh', 'Jammu and Kashmir'] (multi-state)
- **Warli Painting** (Sl. 168, p. 3) — apps `239` → ['239']; dates `2011-07-06`; goods `Handicraft` → `handicraft`; state `India (Maharashtra, Gujarat, Dadara & Nagar Haveli, Daman Diu` → ['Maharashtra', 'Gujarat', 'Dadra and Nagar Haveli and Daman and Diu'] (multi-state)
- **Araku Valley Arabica Coffee** (Sl. 172, p. 4) — apps `607` → ['607']; dates `2018-01-01`; goods `Agricultural` → `agricultural`; state `India (Andhra Pradesh & Odisha)` → ['Andhra Pradesh', 'Odisha'] (multi-state)
- **Dalle Khursani** (Sl. 175, p. 4) — apps `636` → ['636']; dates `2018-12-10`; goods `Agricultural` → `agricultural`; state `India (Sikkim and West Bengal)` → ['Sikkim', 'West Bengal'] (multi-state)
- **Sikki Grass Products of Bihar** (Sl. 97, p. 2) — apps `75` → ['75']; dates `2006-09-21`; goods `Handicraft` → `handicraft`; state `Bihar` → ['Bihar'] (single-state)
- **Sikki Grass Products of Bihar** (Sl. 99, p. 2) — apps `536` → ['536']; dates `2015-12-28`; goods `Handicraft` → `handicraft`; state `Bihar` → ['Bihar'] (single-state)
- **Surat Cut Diamond** (Sl. 153, p. 3) — apps `1388` → ['1388']; dates `UNPARSED: '03.012.2024'`; goods `Manufactured` → `manufactured`; state `Gujarat` → ['Gujarat'] (single-state)
- **Uttarakhand Bedu (Fruit)** (Sl. 637, p. 11) — apps `1188` → ['1188']; dates `UNPARSED: '27.02.2027'`; goods `Agricultural` → `agricultural`; state `Uttarakhand` → ['Uttarakhand'] (single-state)
- **Kancheepuram Silk** (Sl. 481, p. 9) — apps `15` → ['15']; dates `2004-10-07`; goods `Handicraft` → `handicraft`; state `Tamil Nadu` → ['Tamil Nadu'] (single-state)
- **Banglar Rasogolla** (Sl. 662, p. 12) — apps `533` → ['533']; dates `2015-09-18`; goods `Food Stuff` → `food-stuff`; state `West Bengal` → ['West Bengal'] (single-state)
- **Goan Bebinca** (Sl. 123, p. 3) — apps `746` → ['746']; dates `2021-04-05`; goods `Food Stuff` → `food-stuff`; state `Goa` → ['Goa'] (single-state)
- **Kashmir Saffron** (Sl. 181, p. 4) — apps `635` → ['635']; dates `2018-12-03`; goods `Agricultural` → `agricultural`; state `Jammu & Kashmir` → ['Jammu and Kashmir'] (single-state)
- **Pashmina Wool of Ladakh** (Sl. 290, p. 6) — apps `726` → ['726']; dates `2020-12-08`; goods `Handicraft` → `handicraft`; state `Ladakh (UT)` → ['Ladakh'] (single-state)
- **Villianur Terracotta Works** (Sl. 422, p. 8) — apps `201` → ['201']; dates `2010-03-22`; goods `Handicraft` → `handicraft`; state `Pondicherry` → ['Puducherry'] (single-state)
- **Chanderi Sarees** (Sl. 299, p. 6) — apps `7` → ['7']; dates `2004-04-02`; goods `Handicraft` → `handicraft`; state `Madhya Pradesh` → ['Madhya Pradesh'] (single-state)
- **Makrana Marble** (Sl. 444, p. 8) — apps `405` → ['405']; dates `2013-04-09`; goods `Natural` → `natural`; state `Rajasthan` → ['Rajasthan'] (single-state)
- **Malda Nistari Silk Yarn** (Sl. 684, p. 12) — apps `921` → ['921']; dates `2022-07-11`; goods `Handicraft` → `handicraft`; state `West Bengal` → ['West Bengal'] (single-state)
