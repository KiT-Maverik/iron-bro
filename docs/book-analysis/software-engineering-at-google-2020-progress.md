# Software Engineering at Google — Parent draft progress and child-PR integration

All five chapter batches are integrated into this **one parent Draft PR #58**. Original child PR links below are historical audit references, not outstanding parallel work.

## Batch results

**Source reading:** 25 / 25 numbered chapters analyzed (100%). The proposed signal files and five chapter analyses are **now integrated in this single parent PR**, which remains a Draft and has not been merged into `master`.

| Chapters           | Historical batch PR                                    |               New SEG signals | Existing substantive enrichments in the child | Existing citation-only updates in the child |
| ------------------ | ------------------------------------------------------ | ----------------------------: | --------------------------------------------: | ------------------------------------------: |
| 1–5                | [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) |               2 (SEG-001–002) |                                             4 |                                           2 |
| 6–10               | [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) |               3 (SEG-003–005) |                                             2 |                                           1 |
| 11–15              | [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) |               3 (SEG-006–008) |                                             7 |                                           5 |
| 16–20              | [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) |               3 (SEG-009–011) |                                             6 |                                           2 |
| 21–25              | [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) | 3 (SEG-012, SEG-013, SEG-016) |                                            13 |                                           1 |
| **Total proposed** | **5 drafts**                                           |                    **14 new** |                  **32 enrichment operations** |             **11 citation-only operations** |

During reconciliation with current `master`, the Chapter 10 DO-002 enrichment from #60 was consolidated into the existing DO-002 record in #59; the cross-chapter TE-019 publication from Chapter 23 was added directly to #61. The counts above reflect the original batch contributions as assembled into this single PR. Counts are _per former batch PR_, not a deduplicated count of existing source records: a canonical signal can receive source support from multiple chapters and siblings. Other chapter citations have been committed directly to their owning sibling branch rather than copied into later PRs. Details, exact paths and rejected candidates are recorded in child-specific analysis files:

- `docs/book-analysis/software-engineering-at-google-2020.md` expanded in child #59 for Chapters 1–5 (on its own branch).
- `docs/book-analysis/software-engineering-at-google-2020-ch06-10.md` in #60.
- `docs/book-analysis/software-engineering-at-google-2020-ch11-15.md` in #61.
- `docs/book-analysis/software-engineering-at-google-2020-ch16-20.md` in #65.
- `docs/book-analysis/software-engineering-at-google-2020-ch21-25.md` in #68.

**Current-master reconciliation:** parent #58 was brought forward to the newer `master` state without merging any PR. The originally drafted SEG-014/SEG-015 were identified as duplicates of `REL-014` and `REL-019` from the newer _Release It!_ catalog. They were removed from #68; Chapter 25 source attribution now enriches those canonical REL records. Missing SEG ID numbers are deliberate withdrawn draft candidates, not missing chapter coverage.

## Integration and verification gates

- [x] Original PDF identified; all numbered chapters examined in consecutive batches of five.
- [x] Qualifying candidates compared with canonical existing catalog and open sibling work.
- [x] Each batch has a Draft PR, structured supporting source references and per-chapter dispositions.
- [x] Integrate all five chapter batches into parent #58, preserving concurrent edits and chapter-specific source citations.
- [x] Check final-batch new signals against current master; remove two duplicates and preserve new master source updates.
- [ ] Verify all sibling signals have no duplicate IDs, semantic overlap, stale references, invalid frontmatter or unsupported categories after integration.
- [ ] Run repository executable checks/CI and inspect actual workflow results.
- [ ] Obtain explicit approval before merging any PR to its base.

**Current release status:** Only parent Draft PR #58 is intended to remain open for this book. Full executable CI and independent editorial review remain outstanding. No book change has been merged to `master`.
