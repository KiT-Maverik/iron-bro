# Final end-to-end review — all skill-derived Iron Bro signal candidates

> **Agent assignment.** When requested to implement this child PR, work **on the existing head branch of this PR**, not on develop, master, a new PR or a new branch. The base is **PR #160**, feat/matt-pocock-skill-candidates. This is an execution brief, not a declaration that the audit has already run.
>
> **Do not merge this child or parent PR on your own. Do not import to PostgreSQL.** The owner intends to check out the final temporary integration branch on a local machine, perform DB-level deduplication and an explicitly authorized import with the local DB Curator, then **close parent PR #160 without merging it into develop**. Do not carry this staging corpus into the mainline.

## 0. Ground truth and required reading

Read the **actual current files** on the base branch before editing; use their latest content if counts or contracts have changed:

1. studio/skills/signal-requirements/SKILL.md — **all 14 mandatory SR-001 through SR-014** content rules.
2. studio/skills/working-with-signals/SKILL.md — canonical CREATE, EDIT, ENRICH, DEDUPLICATE, RETIRE lifecycle.
3. studio/skills/writing-signal/SKILL.md — source extraction and self-contained signal authoring.
4. studio/skills/processing-external-sources/SKILL.md — source licensing, pinned provenance, publications, company and Legends attribution.
5. new skills/INTEGRATION-PROTOCOL.md; new skills/INTEGRATION-DEDUPLICATION.json; new skills/REVIEW-QUEUE.json.
6. new skills/DB-CURATOR-HANDOFF.md; tools/db-curator/README.md; tools/db-curator/src/schema.ts; tools/db-curator/src/queue.ts (read-only tooling contract).
7. db-migrations/types.ts (PublishedSignalSeed), shared/db/src/schemas/signalAuthoring.schema.ts, shared/db/src/schemas/publication.schema.ts, shared/db/src/constants/signal.constraints.ts, shared/db/src/constants/signalSet.constraints.ts, db-migrations/signal-sets/index.ts and db-migrations/setTypeAssignments.ts.

**Initial inventory as observed at the end of PR #177:** 17 source groups under new skills, 407 extracted source candidates, 76 previously reconciled duplicates, **331 active candidate TypeScript files**. These are GitHub-corpus counts, **not 331 guaranteed new PostgreSQL rows**. Inventory at that time showed **182 staged signal-insert JSON files** within **670 source-local pending JSON files** overall. In particular, OpenAI and Superpowers had no staged signal inserts; the Sentry and Supabase staged signal-insert totals exceeded their active candidate-file totals. Do not trust that prior handoffs are complete, correctly paired, or currently up to date. **Recalculate the entire inventory at audit start and at completion**, including any subsequent branch changes.

The 17 known source groups and the last recorded active counts are: metapokok 46, anthropic 17, openai 13, vercel 39, addy-osmani 19, trail-of-bits 21, superpowers 7, google 14, microsoft 12, github-copilot 9, cloudflare 21, expo 15, sentry 10, supabase 32, prisma 20, stripe 18, ui-ux-pro-max 18. Do not treat this list as a substitute for filesystem discovery.

Existing source-level integration review is useful context, **not evidence that these 331 records received a final independent cross-source audit**. Existing source-local INTEGRATION-REVIEW.json and REVIEW.md files, where present, are evidence to recheck, not decisions to accept blindly. The previously removed 76 aliases must remain resolved; verify their citations, memberships and canonical targets.

## 1. Enumerate and account for the complete corpus

- Recursively discover every candidate from each source's candidates/*.ts exports, draft signal sets and editorial ledgers. Include Matt Pocock candidates and any source folders without a normal candidates/index.ts structure.
- Parse and index all **active** candidates into a machine-readable registry: source group; path; slug; title; category; areas; normalized problem/detection mechanism; publication slugs; proposed sets; quality-audit status.
- Independently inventory all publication definitions, source coverage records, pinned original files/SHA, prior cross-source alias entries, source-local curator handoff operations, and the actual canonical seed for each alias.
- Identify orphan files, stale imports, missing records, repeated slugs, duplicated operation keys, publications with the same canonical source URL under different slugs, unresolved linked publications, and draft sets referring to deleted candidates.
- Maintain a clear accounting identity: extracted proposals = active unique candidates + removed duplicate aliases + explicitly rejected/retired candidates, noting that a review may change the categories. Never silently remove or skip a source.
- Explicitly list any missing source inventory or inaccessible upstream evidence. A record cannot be claimed source-verified if its asserted original material was not inspected.

## 2. Full editorial audit of **each** active signal

Review **the complete contents of each of the 331 current candidate records** individually, not just their name or category. Apply SR-001…SR-014. Every record must be a self-contained **hypothesis/instruction for investigating ONE engineering problem** in a target project, never a confirmed finding, severity score, suggested blanket refactor, implementation assignment, or stylistic preference.

Check every field and revise as needed:

- **slug and name:** stable problem-oriented slug/title, not a topic, recommendation, source name or mutable database code; no near-identical redundant names.
- **summary and problem:** observable failure mechanism, relevant context, boundaries, plausible applicability, and distinction from other independent mechanisms.
- **detection:** concrete inspection targets, evidence to seek, checks/tests or reproduction when relevant, negative controls and reliable discrimination from benign patterns; no assertion that a problem is present before inspection.
- **exceptions:** real acceptable alternatives, mitigations, legitimate constraints, non-applicability and false positives.
- **consequences:** what can happen **if the problem exists and remains**, including realistic causal reasoning and affected parties; no generic "may cause issues", invented outcomes, guaranteed ROI or preset severity.
- **recommendations:** contextual options and engineering considerations, **not** a step-by-step code change / fix-it task or predetermined implementation. The canonical key is **recommendations** (plural); no new authored remediation key anywhere.
- **standalone completeness:** a new coding agent seeing only the one signal must be able to investigate, judge applicability, distinguish false positives, explain conditional impact to a human and discuss options **without** fetching the cited book/skill or consulting another signal.
- **originality and prose:** independently reasoned English technical text, no copied protected expression or translated/closely paraphrased original material, no empty boilerplate, speculative universal claims or bloated repetition. Do not force word/character thresholds or reject a legitimate uncommon signal solely because it seems statistically low-impact.
- **source / reporter:** accurate source value, no attribution of a skill author or employer as the Iron Bro reporter unless explicitly truthful and consented. Preserve real authored provenance without claiming a company or author endorses Iron Bro.

A signal that bundles two separately testable failure mechanisms should be **split** if both are genuinely supported; two candidate files investigating the same engineering mechanism should be **merged** into one canonical record. The outcome is decided by the mechanism, evidence and applicability, not by keyword/embedding similarity or identical consequences alone.

## 3. Global semantic deduplication — no shortcuts

Perform a new **cross-source, full-corpus semantic dedup** across **all active candidate records**, including comparisons involving Matt Pocock and signals previously accepted by different child PRs. Build a compact structured index, shortlist by mechanisms/categories/areas/source clues and inspect the **complete** candidate texts for plausible matches. Run a second broad pass for mismatches with dissimilar wording or category labels; do not rely on exact slug matches only.

For each original active candidate record, explicitly decide:

- **KEEP / NEW in Git corpus:** independently investigable issue (not a promise that it is absent from live PostgreSQL).
- **ENRICH:** the *same* failure mechanism as an earlier canonical, but with valuable additional detection, exceptions, contexts, conditional consequences or recommendations.
- **DUPLICATE:** same mechanism and no substantive new insight; preserve worthwhile citations and set memberships anyway.
- **SPLIT / REWRITE:** content conflates several failure mechanisms or fails the canonical content rules; record stable before/after mapping.
- **REJECT:** lacks a supported, independently investigable engineering problem, or fails source evidence after review; never reject only because subjective importance is low.
- **HOLD:** source or meaning remains genuinely unresolved; explicitly disclose the blocker and do not pretend the batch is ready.

For ENRICH/DUPLICATE: prefer the established earlier canonical record, **preserve its stable slug, valid title, richer substance, citations and previously proposed memberships**; improve relevant fields selectively; union materially supporting publication slugs and proven source/set associations. Delete the redundant TypeScript candidate and its index import, update all draft/registered set mappings and local source review ledgers, and remove stale new-signal insert operations. Keep evidence of removed source candidates in a machine-readable alias map. **Do not overwrite a richer canonical with shorter generic text**. Do not invent IDs or reuse another candidate's UUID. Do not split one genuine mechanism merely to inflate coverage.

Important distinctions to test rather than automatically merge: accessible name vs persistent visible label, keyboard-focus occlusion vs fixed footer hiding last content, late-loading generic content vs image-specific dimensions, client repeat-submission vs server idempotency/atomicity, animation state races vs obsolete data fetches. Similar symptoms do not establish duplication.

**Live PostgreSQL is intentionally not the scope of this child PR.** Existing published catalog entries may duplicate any GitHub-stage candidate, but catalog matching belongs to a later *local* DB Curator agent. Do not claim catalog-wide uniqueness from reviewing only the Git corpus. If DB access happens to be connected, do not mutate it and do not turn this task into an uncontrolled bulk DB audit.

## 4. Classification and applicability audit

Validate against **actual** schemas/enums and semantic scope, not guessed labels. Exactly one canonical category from:

- AIE AI engineering; ARC Architecture; CDQ Code Quality; MNT Maintainability; CRS Correctness; SEC Security; PRF Performance; RLB Reliability; TST Test Quality; ALY Accessibility; UXP User Experience; OBS Observability; EFC Engineering Efficiency.

Check whether **the core failure mechanism** belongs in the assigned category; do not use one category as a vague catch-all, and do not confuse category with where code lives.

Audit each areas array using the current signalAreaValues (frontend, backend, api, database, data-pipelines, tests, ci-cd, infrastructure, mobile, tooling, repository, documentation, dependencies, agent-workflows, mcp, prompts, agent-context, agent-skills, rag, agent-personas, model-integration, cross-cutting, types). Areas are independent review surfaces: include only those the investigation actually covers, de-duplicate values, and require **cross-cutting to appear alone**.

Audit all **six** technology facets — languages, frameworks, runtimes, ecosystems, tools, agentEnvironments — plus architectureStyles. Fix overbroad, falsely restrictive, inconsistent and invented facet values. An **empty array means no verified restriction**, not positive proof of universality. Use agnostic only when genuinely justified, never together with concrete values. Distinguish framework from runtime, tool from ecosystem, and agents from ordinary code. Verify technical applicability rather than copying tags from the source's repository.

## 5. Publications, source fidelity and signal-set associations

For **every** candidate and surviving canonical, inspect claimed publication/source support. Verify the actual pinned GitHub skill files (or precisely identified source sections), repo/SHA/URL, factual authorship and per-folder license as needed. Keep independent original wording, original source links and verified metadata in PublicationSeed shape. No invented author, publication year or chapter. Reconcile identical canonical publication URLs and slugs across all source folders. A source link is **not** a replacement for standalone investigation instructions.

Verify **every** claimed corporate affiliation using the rules in processing-external-sources section 5:

- Official company document vs employee-authored independent work vs community/mirror are distinct. Verify employment *at the time of authorship* if employee affiliation is used. A company-owned collection does not automatically own every contributed skill.
- Maintain original publication link **and** justified membership in the correct existing canonical company Signal Set (e.g. company-openai, company-anthropic, company-google, company-microsoft, company-github, company-cloudflare, company-prisma, company-stripe, company-vercel), when source evidence supports it.
- A surviving canonical may belong to multiple company sets **because of multiple verified sources**. Deduplication must **not** discard the other source's set membership.
- Propose new organization sets and independently supported expert/Legends sets using supported set types only, with evidence, not based solely on popularity or a repository name. **Do not auto-register** an unapproved community/Legends/company proposal or invent set UUIDs.
- Check that all canonical source publication associations and proposed set memberships are preserved when merging duplicate files from separate groups.

Review the temporary Matt Pocock staged source tree separately: original copied upstream skills must not leak into the intended permanent codebase. The parent PR #160 is **not destined for develop**, but unwanted source copies should still be identified, and review should not depend on an untracked future network source.

## 6. Reconcile source-local DB Curator handoff **without DB writes**

Compare the latest set of canonical active TS candidates and surviving sources to **all** source-local curator-handoff/pending trees. The prior 182 signal insert operations for 331 candidates were incomplete; other handoff counts contain stale references. Do not assume generated JSON is correct because a file exists.

For each approved **Git-corpus-unique** candidate, ensure exactly one appropriate source-local **proposed** signals/insert/<slug>.json reflecting the *current reviewed* fields (not an old draft), or document why intentionally withheld. For any canonical content changed, reconcile the corresponding proposed signal JSON. Check the strict curator insert schema, current recommendations field, valid category/area/facets, and exclude supportingPublications, provenance, editorial statuses, reporter account IDs, DB UUIDs/indexes and all unsupported columns.

For all publications and memberships, ensure that proposed JSON links resolve to existing-or-proposed publication/set/canonical slugs, do not duplicate the same logical pair, do not point at deleted duplicate slugs, and reuse existing canonical publication IDs/slugs where applicable. Resolve stale extra inserts and missing source JSON; when several source groups cite one canonical, there must be **one** intended canonical signal insertion, with all valid publication/set links preserved. Any source-local approved signal-set insert proposal requires independent set approval; don't silently turn draft community/Legends sets live.

For this Git-only review, keep proposed operations in tracked source-local curator-handoff folders, **not** in tools/db-curator/pending. The operator's ignored local queue is the only MCP-readable queue; **do not populate it**, call apply_changes, write to PostgreSQL, run migrations, or claim DB inserts happened. Published-DB comparison may later transform a proposed NEW into an existing-signal update or association-only operation; the local agent must do that after checking the live catalog. Never force an insert merely to make staged JSON counts line up.

## 7. Required lasting deliverables **in this child PR**

1. **Real fixes** to every candidate field, publication/attribution draft, canonical TS file, index and set proposal that fails your audit, in the existing source folders. Remove confirmed duplicate source files; don't just write comments.
2. new skills/FINAL-CORPUS-AUDIT-DECISIONS.json (or documented JSONL): **one entry per candidate in the pre-audit inventory**, including source group, original path/slug, final canonical slug/path, outcome, issue-specific reason, audited SR rules/field checks, category/area/facet decisions, source citations, proposed set memberships and actions. Ensure removed candidates remain represented by aliases.
3. new skills/FINAL-CORPUS-AUDIT-REPORT.md: full initial/final counts per source, NEW/ENRICH/DUPLICATE/SPLIT/REJECT/HOLD totals, concise change log by category, discovered systemic errors and fixes, accepted exceptions, unresolved evidence, attribution and licensing caveats, source references, and the precise static/runtime checks **actually executed**.
4. Reconciled new skills/INTEGRATION-DEDUPLICATION.json, source-local REVIEW / INTEGRATION-REVIEW / SOURCE-REVIEW documents and source draft sets. If these are stale or contradictory, repair them and explain how you reconciled historical counts.
5. Reviewed and consistent **source-local** curator JSON proposals for all approved surviving candidate and source associations; provide a before/after operation matrix by table and group. Do not overwrite or silently replicate an operation merely because the same slug appeared in several source folders.
6. A concise handoff for the **subsequent separate local PostgreSQL agent**: exact final Git candidate count, complete source operation paths, unresolved DB collision risks, required database schema/migration readiness for recommendations, local MCP query_entities signals__deduplication + paginated shortlist + get_entity verification, expected new/update/link decisions, and safe list_pending_changes → preview_changes → **owner-authorized** apply_changes flow.

## 8. Acceptance criteria and operational boundaries

- **100% coverage:** every pre-audit candidate has a recorded independent content/classification/provenance decision; count and source group reconcile, with no silent missing files or record.
- **Semantic dedup:** no known duplicate remains as an active candidate or a separate signal insert; all alias publications, supporting context and verifiable company/Legends set relationships survive under canonicals.
- **Signal contract:** every accepted active signal meets **all SR-001…SR-014** rules, uses recommendations, is inspectable in isolation, and distinguishes actual engineering risk from acceptable alternatives. Do not use arbitrary length or severity thresholds.
- **Classification:** valid meaningful categories and areas, correct cross-cutting constraint, all six facets + architectureStyles checked, no inferred framework/language constraints from the source skill alone.
- **Provenance/sets:** version-pinned original sources wherever possible, valid PublicationSeed metadata, no broken/duplicated canonical references, honest ownership/license/Legends evidence and no stale memberships.
- **Handoff integrity:** source-local JSON is strict-schema-valid in an actual validation run if dependencies are available; no deleted candidate references or multiple signal inserts for one canonical; all proposed publication/set relationships resolve.
- **Verification:** run repo/source typechecking, format/lint, available validators and schema checks as the environment allows. If unavailable, explicitly mark **NOT RUN** and supply exact commands/environment blockers. A passed structural regex/string inspection is **not** a TypeScript compile or Zod parse. Do not falsely claim CI/DB checks passed. A verification failure is not acceptable as unexplained.
- **Review state:** leave the child PR open in Draft and report findings. Do not merge it or #160 without explicit owner request. Do not modify production app, migrations, public MCP, published catalog rows, unrelated projects, or current develop/master. Never write/delete DB data or grant DB access as part of this PR.
- **Work style:** review comprehensively in bounded batches if needed, but **complete all batches** and re-scan globally after edits so merging duplicates cannot leave orphan citations/index entries. Don’t stop at a generic audit plan or ask for missing catalog access to begin the Git-only work.

## Ownership and completion definition

The child PR is an audit/correction workspace only. The owner will use its reviewed result, normally merged back into **temporary** parent PR #160 after approval, for local DB reconciliation. The subsequent local database operator may import approved NEW signals, enrich existing DB canonicals, associate sources and sets, check results, then close #160 **without merging it to develop**. That sequence is not authorization for this PR's agent to execute the import or merge.
