# Software Engineering at Google (2020) — Iron Bro analysis

## Bibliography and source
- Titus Winters, Tom Manshreck, and Hyrum Wright (curators), *Software Engineering at Google: Lessons Learned from Programming Over Time*. O’Reilly Media, first edition, March 2020 (provided PDF includes September 2020 revision).
- Publisher reference: https://oreil.ly/software-engineering-at-google
- Source: user-provided complete PDF (602 PDF pages); analytical notes only, no book text copied into this repository.
- Interpretation: repository-inspectable signals, not social prescriptions, specific bug reports or unconditional rules.

## Pull request organization
- This draft parent PR tracks the book.
- Work is delivered in **child PRs**, each targeting this book branch, in five-chapter batches.
- Child PRs are **not** merged automatically. The source analysis is staged and verified before final integration.

## Complete chapter coverage
| Batch | Ch. | Chapter | Status |
| --- | ---: | --- | --- |
| 1 | 1 | What Is Software Engineering? | Analyzed in draft [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) — not integrated |
| 1 | 2 | How to Work Well on Teams | Analyzed in draft [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) — not integrated |
| 1 | 3 | Knowledge Sharing | Analyzed in draft [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) — not integrated |
| 1 | 4 | Engineering for Equity | Analyzed in draft [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) — not integrated |
| 1 | 5 | How to Lead a Team | Analyzed in draft [#59](https://github.com/KiT-Maverik/iron-bro/pull/59) — not integrated |
| 2 | 6 | Leading at Scale | Analyzed in draft [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) — not integrated |
| 2 | 7 | Measuring Engineering Productivity | Analyzed in draft [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) — not integrated |
| 2 | 8 | Style Guides and Rules | Analyzed in draft [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) — not integrated |
| 2 | 9 | Code Review | Analyzed in draft [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) — not integrated |
| 2 | 10 | Documentation | Analyzed in draft [#60](https://github.com/KiT-Maverik/iron-bro/pull/60) — not integrated |
| 3 | 11 | Testing Overview | Analyzed in draft [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) — not integrated |
| 3 | 12 | Unit Testing | Analyzed in draft [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) — not integrated |
| 3 | 13 | Test Doubles | Analyzed in draft [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) — not integrated |
| 3 | 14 | Larger Testing | Analyzed in draft [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) — not integrated |
| 3 | 15 | Deprecation | Analyzed in draft [#61](https://github.com/KiT-Maverik/iron-bro/pull/61) — not integrated |
| 4 | 16 | Version Control and Branch Management | Analyzed in draft [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) — not integrated |
| 4 | 17 | Code Search | Analyzed in draft [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) — not integrated |
| 4 | 18 | Build Systems and Build Philosophy | Analyzed in draft [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) — not integrated |
| 4 | 19 | Critique: Google's Code Review Tool | Analyzed in draft [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) — not integrated |
| 4 | 20 | Static Analysis | Analyzed in draft [#65](https://github.com/KiT-Maverik/iron-bro/pull/65) — not integrated |
| 5 | 21 | Dependency Management | Analyzed in draft [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) — not integrated |
| 5 | 22 | Large-Scale Changes | Analyzed in draft [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) — not integrated |
| 5 | 23 | Continuous Integration | Analyzed in draft [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) — not integrated |
| 5 | 24 | Continuous Delivery | Analyzed in draft [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) — not integrated |
| 5 | 25 | Compute as a Service | Analyzed in draft [#68](https://github.com/KiT-Maverik/iron-bro/pull/68) — not integrated |

## Attribution and deduplication rules
- Compare each candidate by causal mechanism, diagnostics and remediation, not by terminology or category.
- New and existing signals must cite the source in canonical `supportingPublications` metadata with chapter/section context.
- Only add a new signal for a distinct recurring repository-inspectable problem.
- Record rejected and duplicate candidates, including zero-yield chapters.
- No merge until explicitly approved by the user.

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

