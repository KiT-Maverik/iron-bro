# Matt Pocock skills — isolated signal extraction workspace

Status: **stage 1 — candidate extraction complete; editorial review and DB deduplication not started**.

This directory is intentionally kept at `new skills/metapokok/` as requested. Its content is separate from the existing published catalog, database migration/seed directories, and runtime application.

## Inventory

- **46 individual signal candidates** in [candidates/](candidates/), in typed TypeScript files with a [candidate-only registry](candidates/index.ts). Each has `summary`, `problem`, `detection`, `consequences`, `remediation` and `exceptions`, plus `provenance.sourcePaths`.
- [Legends test-set draft](signal-set.ts) with slug `matt-pocock-skills`, canonical set type `legend`, UI group `legends` and candidate-slug membership. It **does not** create a live database set or import unreviewed signals.
- [Source snapshot](source-skills/) of the complete upstream `skills/` subtree at commit [`f72828b1963140a33111a18bb3c4c64ebac305bc`](https://github.com/mattpocock/skills/commit/f72828b1963140a33111a18bb3c4c64ebac305bc), with its MIT [LICENSE](source-skills/LICENSE).
- [Source skill coverage](SOURCE-COVERAGE.md), [editorial review](REVIEW.md) and the [TypeScript candidate contract](candidate.types.ts).

## Stage gates (do not skip)

1. **Extract — complete.** Treat every record as a candidate, not a verified defect or a unique new signal. Some candidates deliberately overlap in scope and need editorial distinction.
2. **Editorial review — pending.** Confirm that every candidate is an inspectable problem, not a mere inverse of a workflow recommendation; ground it in the pinned upstream source; refine recognizers and exceptions, then accept / revise / reject each one. Review internal overlap only; do not compare to the existing Iron Bro catalog yet.
3. **Deduplication against Iron Bro — BLOCKED pending explicit owner instruction.** Do **not** enumerate or load the existing ~780 Markdown/TS records. Use the selective catalog tools or compact index the owner provides later; fetch full records only for likely matches. No existing signal slugs, IDs or publication links have been guessed.
4. **Import/publish — BLOCKED.** Only after review and deduplication: register provenance/publications, register the canonical `SignalSetSlug` and `legend` type assignment, migrate accepted new candidates into the trusted import format, attach accepted existing signals via relational membership, run validation and explicitly import with database authorization. No schema migration is required just to author a draft, but live set import remains a separate operation.

## Attribution and safety

Original skill material is © its owners and redistributed under the upstream MIT license. These 46 signal candidates are **independent interpretations** of engineering guidance, not quotes, claims of author endorsement, or independent empirical validations. Provenance links identify **source material supporting an idea**, not confirmation of its universal validity. `source: 'ai'` means the signals were proposed through AI-assisted interpretation rather than a personal incident attributed to a human.

No source documentation files are included in the runtime agent prompt automatically: they live in this isolated staging folder. Never bulk-read legacy signal files as a dedup strategy.
