# Final corpus audit — progress and safety handoff (NOT FINAL)

> **Status: INCOMPLETE — structural reconciliation, targeted editorial corrections and pinned-publication path verification completed; independent full-corpus content/source audits still pending.** This is an accurate work record for Draft PR #194, not a declaration of independent editorial approval. Do not merge PR #194 or parent #160, and do not import these proposed JSON files into the DB pending a full source/content review.

## Scope and baselines

- Branch: `audit/skill-signal-corpus-final`, child of temporary parent #160; original task snapshot `d96728d2675551870759ecee92822fe97a6df18a`.
- Current Git candidate files: **330** across **17** source groups, not the assignment's historical 331. Sentry has 11, including `frequent-query-missing-matching-index`; Supabase has 33, including `heap-fetch-heavy-query-with-uncovered-index`. Both are present in their TS candidate indexes.
- Historical dedup ledger: 79 removed source aliases (76 from earlier child integrations plus 3 Matt Pocock merges confirmed in #194), all pointing to active canonicals. Reconciled accounting = **409 originally extracted = 330 current candidates + 79 removed aliases**; semantic comparison against live PostgreSQL remains deferred. Global `INTEGRATION-DEDUPLICATION.json` now reflects this current inventory.
- No Git-active duplicate signal slug detected. **This does not imply that any of the 330 candidates is novel relative to live PostgreSQL or that the 333 have passed an independent SR-001…SR-014 editorial review.**
- At start: **670** tracked source-local curator operations including **182** signal inserts. At this snapshot: **1166** operations: **330** signals, **166** publication inserts, **496** signal↔publication links, **174** signal↔set links. Additional JSON is tracked source-local staging, *never* the ignored local executable DB Curator queue.

## Per-source before/after operations

| Source | Active TS | Original ops | Current ops | Signal inserts | Publication inserts | Publication links | Set links |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| addy-osmani | 19 | 20 | 72 | 19 | 18 | 35 | 0 |
| anthropic | 17 | 8 | 83 | 17 | 11 | 37 | 18 |
| cloudflare | 21 | 89 | 89 | 21 | 13 | 31 | 24 |
| expo | 15 | 58 | 58 | 15 | 13 | 30 | 0 |
| github-copilot | 9 | 47 | 47 | 9 | 14 | 24 | 0 |
| google | 14 | 54 | 54 | 14 | 9 | 16 | 15 |
| metapokok | 43 | 2 | 126 | 43 | 12 | 71 | 0 |
| microsoft | 12 | 52 | 52 | 12 | 8 | 17 | 15 |
| openai | 13 | 0 | 51 | 13 | 10 | 14 | 14 |
| prisma | 20 | 79 | 79 | 20 | 8 | 26 | 25 |
| sentry | 11 | 40 | 40 | 11 | 8 | 21 | 0 |
| stripe | 18 | 74 | 74 | 18 | 6 | 27 | 23 |
| supabase | 33 | 75 | 75 | 33 | 2 | 40 | 0 |
| superpowers | 7 | 0 | 30 | 7 | 11 | 12 | 0 |
| trail-of-bits | 21 | 2 | 57 | 21 | 14 | 22 | 0 |
| ui-ux-pro-max | 18 | 52 | 52 | 18 | 2 | 32 | 0 |
| vercel | 39 | 18 | 127 | 39 | 7 | 41 | 40 |
| **Total** | **330** | **670** | **1166** | **330** | **166** | **496** | **174** |

## Confirmed corrections in this PR

1. Reconciled global dedup ledger's stale 331/407 and Sentry/Supabase counts to the actual 333/409 Git corpus.
2. Filled missing proposed `signals/insert/<slug>.json` files across Matt Pocock, Anthropic, OpenAI, Vercel, Addy Osmani, Trail of Bits and Superpowers, using the allowlisted source candidate fields and canonical `recommendations` field; populated proposed publication and corresponding association files. The original Git staging never reached a live DB queue.
3. Filled source-local pinned publication draft JSON for these groups, and existing-company set membership proposals where an existing canonical set was available (Anthropic, OpenAI, Vercel). No unapproved community/Legends/company sets were created.
4. Removed **32 repeated logical `signalSlug + publicationSlug` link drafts** from duplicated source folders while keeping one link per pair, normally under the cited source's group. No accepted source citation was intentionally discarded. Also removed **6 logically duplicated company-set membership proposals** while preserving their original equivalent association files.
5. Created `FINAL-CORPUS-AUDIT-DECISIONS.json` with **333 pre-audit original-path entries**. Three are `DUPLICATE` and 330 remain `HOLD` pending independent editorial review; the file preserves original identity even after deletions.
6. Confirmed three independent in-source semantic aliases by full-record comparison, preserving existing Matt Pocock canonical identities and bibliography: `tautological-test` → `non-independent-test-oracle`, `private-implementation-testing` → `implementation-coupled-test`, and `pass-through-abstraction` → `shallow-module`. Removed their TS files, index imports, separate insert drafts and redundant link drafts. Their canonicals gained additional investigative content.
7. Rewrote 11 other Matt Pocock hypotheses with context-dependent detection, real exceptions, conditional consequences, options instead of implementation instructions, and corresponding current JSON payloads. Corrected 12 additional signals’ category/technology facets in OpenAI, Expo, Google, Trail of Bits, Supabase and Addy Osmani using mechanism-driven applicability rather than producer labels.
8. Independently loaded all 17 source repos at their pinned Git commits and checked **166/166** typed publication URLs against the actual immutable tree paths; created `FINAL-CORPUS-SOURCE-VERIFICATION.json` with path-level results, upstream authorship/rights caveats and explicit markers where source-content substantiation remains pending. Selected original Matt Pocock reference texts were read for the editorial corrections. See license caveats below.

## Structural checks actually performed

- GitHub recursive tree inventory: **PASS** for 330 unique candidate paths and 330 proposed signal inserts with matching slug identities; extra inserts = 0; candidates without inserts = 0.
- Publication slug uniqueness across tracked pending inserts: **PASS** (166 unique of 166).
- Source-local publication link path identity and referential resolution to proposed candidates/publications: **PASS** (0 unresolved); duplicate link pairs: **0**.
- Source-local set-link filename pairing: 0 unresolved signal slug references, 0 duplicate logical pairs, by path-based structural check. 
- All 79 alias canonical slugs are active, 3 newly removed candidates are represented by aliases; no known removed alias slug remains active.
- Static extraction for newly generated candidate JSON used a restricted literal-object parser, supported required fields and dropped editor-only metadata; **NOT equivalent to TypeScript compiler, Zod validation or full manual content review**.
- TypeScript compile: **NOT RUN** (no executable authenticated repository checkout/dependencies in connector session).
- Runtime curator Zod schema parse: **NOT RUN**.
- Prettier/ESLint/automated project validators: **NOT RUN**.
- Pinned publication repo/SHA/file-path existence: **PASS** (166/166; see `FINAL-CORPUS-SOURCE-VERIFICATION.json`). Selected license texts inspected: Matt Pocock MIT, Anthropic/OpenAI Apache-2.0 by skill, Trail of Bits CC BY-SA 4.0, Sentry security-review has OWASP CC BY-SA 4.0; Expo animation credits independent author Emil Kowalski; GitHub awesome-copilot contains community authors and independent licenses. Vercel Labs pinned tree has no root LICENSE identified. **Per-signal independent source support, copyright-safe prose comparison, author/company identity, and proposed Legends memberships remain INCOMPLETE.**
- Seven classification scope dimensions: targeted corrections applied to 12 known issues; independent end-to-end inspection of all 330 active records is **NOT COMPLETE**.
- Full SR-001…SR-014 individual accept/reject audit: **NOT COMPLETE**. Selected Matt Pocock candidates and known overlap pairs were reviewed and corrected; do not generalize that result to all 330.
- No database, migration, local MCP queue, `preview_changes`, or `apply_changes` was touched or run.

## Editorial holds / remaining required work

Of the **333 original candidates, 330 entries remain HOLD and 3 have confirmed DUPLICATE decisions**; the 330 are *not accepted NEW*. Review the actual full contents for each, check problem/detection/exceptions/consequences/recommendations and categories/areas/six facets/architectureStyles, and independently verify the pinned upstream source passages and copyright/ownership context. Examine cross-source near matches by **failure mechanism**, not title-only tokens. Preserve all 79 recorded alias publications and company/Legends memberships. Correct candidate TS and resulting proposed JSON together for each actual edit. Repair source-local REVIEW/SOURCE-REVIEW/integration records to reflect final decisions. Only after the full editorial pass change each per-original entry to KEEP/ENRICH/DUPLICATE/SPLIT/REJECT with a candidate-specific reason and any canonical target; remove stale operations for deleted candidates. Re-run the global reference scan.

Potential distinctions for semantic review include keyboard occlusion vs footer-hidden content, idempotency of a browser request vs atomic server deduplication, images vs generic late-loading layout shift, and stale async responses vs animation-state races. Overlap in consequences or words alone is insufficient reason to merge.

## Rights, provenance and attribution caveats

The original sources remain version-pinned, but 166/166 existence checks are **not** proof that the derived engineering hypothesis appears in the body or belongs to a specific employer. Trail of Bits root CC BY-SA 4.0, Sentry's OWASP-derived security references and per-folder licences in the GitHub community and Expo collections need per-signal interpretation. The original source files are not copied into the proposed queue. New company/community/Legend sets remain unapproved. The `FINAL-CORPUS-SOURCE-VERIFICATION.json` manifest explicitly marks `bodySupportsHypothesis` and per-skill authorship as not independently confirmed; the manifest is path verification only.

## Safe local database-agent handoff (future, separate owner authorization)

1. Treat `new skills/<source>/curator-handoff/pending/` as unapproved **tracked proposal files**. This snapshot is **not yet safe for bulk import**. The executable local operator queue is separately ignored at `tools/db-curator/pending/`; do not populate it until individual records are editorially approved and de-duplicated against actual PostgreSQL.
2. Verify the target database has the `recommendations` column and PR #179's schema transition/migrations applied; the curator itself does not migrate schema.
3. Use local MCP `query_entities` to generate `signals__deduplication`, page a shortlist 1–50 at a time, then `get_entity` on each match. Compare full mechanisms and existing supporting links before deciding NEW vs ENRICH vs association-only. Check actual `publications` and existing set identities and URLs; never invent UUIDs or register unapproved sets.
4. Copy only reviewed selected source-local proposals into local `tools/db-curator/pending/`, eliminating same-pair relations and stale signal inserts; inspect `list_pending_changes({tables:'all'})`, then `preview_changes` with dependent tables selected. `apply_changes({tables:[...], planId})` requires *specific separate owner authorization* and a fresh reviewed planId; it must never run during this PR audit.
5. After approved import, refresh catalog query snapshots, verify actual signal IDs and associations and cleanup errors. Parent PR #160 remains temporary and is to be closed after authorized local DB reconciliation, not merged into develop.

## Status

**NOT READY TO MERGE OR IMPORT.** Source-local JSON count parity is necessary but not sufficient. This report records verified structural changes and outstanding editorial/validation gaps, rather than claiming fulfillment of the entire PR #194 brief.
