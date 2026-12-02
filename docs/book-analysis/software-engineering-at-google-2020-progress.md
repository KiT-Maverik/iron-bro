# Software Engineering at Google — Parent draft progress and child-PR integration

This document is kept **separate from the initial analysis document** because child #59 also edits `docs/book-analysis/software-engineering-at-google-2020.md`. Preserve the original parent version of that file until integrating child #59 to avoid competing edits.

## Batch results

**Source reading:** 25 / 25 numbered chapters analyzed (100%) across five independent, still-open child draft PRs. This parent branch contains the coordination document only; **the proposed signal changes and batch analyses remain on child branches until explicitly integrated and reviewed.**

| Chapters | Child PR | New SEG signals | Existing substantive enrichments in the child | Existing citation-only updates in the child |
| --- | --- | ---: | ---: | ---: |
| 1–5 | [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) | 2 (SEG-001–002) | 4 | 2 |
| 6–10 | [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) | 3 (SEG-003–005) | 3 | 1 |
| 11–15 | [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) | 3 (SEG-006–008) | 7 | 4 |
| 16–20 | [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) | 3 (SEG-009–011) | 6 | 2 |
| 21–25 | [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) | 5 (SEG-012–016) | 12 | 0 |
| **Total proposed** | **5 drafts** | **16 new** | **32 enrichment operations** | **9 citation-only operations** |

Counts are *per child PR*, not a deduplicated count of existing source records: a canonical signal can receive source support from multiple chapters and siblings. Other chapter citations have been committed directly to their owning sibling branch rather than copied into later PRs. Details, exact paths and rejected candidates are recorded in child-specific analysis files:

- `docs/book-analysis/software-engineering-at-google-2020.md` expanded in child #59 for Chapters 1–5 (on its own branch).
- `docs/book-analysis/software-engineering-at-google-2020-ch06-10.md` in #60.
- `docs/book-analysis/software-engineering-at-google-2020-ch11-15.md` in #61.
- `docs/book-analysis/software-engineering-at-google-2020-ch16-20.md` in #65.
- `docs/book-analysis/software-engineering-at-google-2020-ch21-25.md` in #68.

## Integration and verification gates
- [x] Original PDF identified; all numbered chapters examined in consecutive batches of five.
- [x] Qualifying candidates compared with canonical existing catalog and open sibling work.
- [x] Each batch has a Draft PR, structured supporting source references and per-chapter dispositions.
- [ ] Integrate child branches carefully into parent #58, preserving concurrent edits and chapter-specific source citations.
- [ ] Verify no duplicate IDs, semantic overlap, stale references, invalid frontmatter or unsupported categories after integration.
- [ ] Run repository executable checks/CI and inspect actual workflow results.
- [ ] Obtain explicit approval before merging any PR to its base.

