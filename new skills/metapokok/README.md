# Matt Pocock skills — isolated signal extraction workspace

Status: **candidate extraction complete; source-level cross-PR deduplication completed. Canonical PostgreSQL deduplication remains delegated.**

This directory is intentionally kept at `new skills/metapokok/` as requested. Its content is separate from the existing published catalog, database migration/seed directories, and runtime application.

## Inventory

- **46 individual signal candidates** in [candidates/](candidates/), in typed TypeScript files with a [candidate-only registry](candidates/index.ts), which also exports an explicitly gated `candidateImportEntries` collection in `ReviewedSignalSeed[]` format. Each has `summary`, `problem`, `detection`, `consequences`, `recommendations` and `exceptions`, plus `provenance.sourcePaths` and `supportingPublications` containing **publication slugs** that resolve to pinned original `SKILL.md` URLs in `publications.ts`. Multiple source skills become multiple publication entries.
- [Legends test-set draft](signal-set.ts) with slug `matt-pocock-skills`, canonical set type `legend`, UI group `legends` and candidate-slug membership. It **does not** create a live database set or import unreviewed signals.
- [Source snapshot](source-skills/) of the complete upstream `skills/` subtree at commit [`f72828b1963140a33111a18bb3c4c64ebac305bc`](https://github.com/mattpocock/skills/commit/f72828b1963140a33111a18bb3c4c64ebac305bc), with its MIT [LICENSE](source-skills/LICENSE).
- [Source skill coverage](SOURCE-COVERAGE.md), [editorial review](REVIEW.md) and the existing [published-signal TypeScript contract](../../db-migrations/types.ts).

## Stage gates (do not skip)

1. **Extract — complete.** Treat every record as a candidate, not a verified defect or a unique new signal. Some candidates deliberately overlap in scope and need editorial distinction.
2. **Editorial review — pending.** Confirm that every candidate is an inspectable problem, not a mere inverse of a workflow recommendation; ground it in the pinned upstream source; refine recognizers and exceptions, then accept / revise / reject each one. Review internal overlap only; do not compare to the existing Iron Bro catalog yet.
3. **Deduplication against Iron Bro — BLOCKED pending explicit owner instruction.** Do **not** enumerate or load the existing ~780 Markdown/TS records. Use the selective catalog tools or compact index the owner provides later; fetch full records only for likely matches. No existing signal slugs, IDs or publication links have been guessed.
4. **Import/publish — BLOCKED.** Only after review and deduplication: reconcile and register the draft publication seeds from `publications.ts`, register the canonical `SignalSetSlug` and `legend` type assignment, register only accepted `PublishedSignalSeed` candidates in the trusted importer, attach accepted existing signals via relational membership, run validation and explicitly import with database authorization. No schema migration is required just to author a draft, but live set import remains a separate operation.

## Attribution and safety

The verbatim upstream skill snapshot is redistributed under its MIT license, including the upstream copyright and license notice. The 46 independently formulated candidates express engineering problems and do not reproduce skill instructions; their underlying ideas are not copyrighted merely because a skill describes them. Preserve MIT notices if copying or distributing any original source files or substantial protected portions, but a standalone original signal with a source hyperlink is not made MIT-licensed by the citation. These 46 signal candidates are **independent interpretations** of engineering guidance, not quotes, claims of author endorsement, or independent empirical validations. Provenance links identify **source material supporting an idea**, not confirmation of its universal validity. `source: 'ai'` means the signals were proposed through AI-assisted interpretation rather than a personal incident attributed to a human.

No source documentation files are included in the runtime agent prompt automatically: they live in this isolated staging folder. Never bulk-read legacy signal files as a dedup strategy.

## Local MCP catalog handoff

Merged PR #159 adds a separate `tools/db-curator` MCP. The 46 typed Matt Pocock candidates are still **unreviewed** and must **not** be blindly queued as signal inserts. After individual source review and semantic deduplication, the integration reviewer generates approved, source-local `curator-handoff/pending/` JSON artifacts following `new skills/DB-CURATOR-HANDOFF.md`. The strict curator `signals` schema does not accept `supportingPublications`; source/publication and set links are separate `signal_publications` / `signal_set_members` insert records. Staging in Git does not populate the ignored local queue or authorize an `apply_changes` call.

## Candidate publication URL policy

- Every candidate satisfies the existing `PublishedSignalSeed` contract; `supportingPublications` contains **publication slugs** (not raw URLs, and not `PublicationInput[]`).
- Typed `publications.ts` exports `mattPocockPublicationSeeds: readonly PublicationSeed[]` with stable slugs, titles and pinned commit URLs directly to the source `SKILL.md` files.
- Multiple originating skills may be linked. Supplementary source files stay in `provenance.sourcePaths` for inspection without pretending each is a standalone skill.
- Candidate TypeScript shape is ready for trusted import, **but candidates and publication seeds are not registered in the live importer**, and no database import runs automatically.
- Citation is provenance, not author endorsement. On deduplication, preserve canonical signal identity and add source links; do not import duplicate problems.

## Mandatory cleanup before merging this PR

- [ ] Delete the entire temporary `new skills/metapokok/source-skills/` directory from the PR branch **before merging**. Upstream originals are not a product artifact.
- [ ] Preserve version-pinned URLs, source commit, typed candidates and publication seeds to support future signal enrichment into standalone agent instructions.
- [ ] Confirm final PR diff contains no original source copies; deleting them from the branch's current tree does **not** erase earlier Git history.
- [ ] Integrate and semantically deduplicate child source PRs according to `new skills/INTEGRATION-PROTOCOL.md`. Do not bulk-read historical signals; use selective lookup.

## Cross-source citations and test sets

Five Addy Osmani / Anthropic source candidates were merged into earlier Matt Pocock signals, without changing Matt's candidate count of 46. Those surviving Matt signals now include the additional source publication slugs; the Addy Osmani Legends proposal and `company-anthropic` proposal include the surviving canonical slugs, preserving both sets' attribution. See `new skills/INTEGRATION-DEDUPLICATION.json`.
