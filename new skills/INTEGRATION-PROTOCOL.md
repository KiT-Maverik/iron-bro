# Iron Bro: parallel skills-source integration protocol

## Branch ownership / scope

- Integration parent: `feat/matt-pocock-skill-candidates` (Draft PR #160). **All source PRs target this branch**, not `develop` or `master`.
- Each source PR has exactly one independently owned branch, based on the parent's common skill-writing commit, and edits **only** `new skills/<source-key>/`. No agent rebases, force-pushes to or merges into the parent without the integration review.
- External source intake and complete publication metadata follow `studio/skills/processing-external-sources/SKILL.md`. The canonical content standard is `studio/skills/signal-requirements/SKILL.md`; operations follow `studio/skills/working-with-signals/SKILL.md`. The existing `studio/skills/writing-signal/SKILL.md` is a compatibility entrypoint for all 16 assigned source PRs. In a source PR, use `new skills/REVIEW-QUEUE.json` to obtain the upstream pinned SHA. If the snapshot becomes unreachable, document the new SHA and why; do not silently follow moving HEAD.
- Agents can run in parallel, but **deduplication and merges are sequential across chats and sessions**. Every reviewer reads the latest integration-parent HEAD immediately before deduplicating and merging. Source-specific folders prevent write conflicts. The source inventory is not evidence a source was fully reviewed until the agent completes its PR.

## Agent task: when told "do <PR-number>"

1. Read the PR description, root `writing-signal` entrypoint and the canonical `signal-requirements` and `working-with-signals` skills (fetch read-only from the latest parent branch when absent on the older child commit); checkout **the existing PR head branch**.
2. Read `studio/skills/processing-external-sources/SKILL.md`; fetch the exact upstream repo at pinned commit and record default branch HEAD **at completion** separately from the analyzed snapshot; inventory `SKILL.md`, relevant linked instructions and individual file licenses. Review content, not just names and README.
3. Derive distinct, source-grounded engineering problem hypotheses without targeting a number or prejudging their eventual statistical usefulness. Skip generic how-to and product UI usage. Some sources legitimately yield zero.
4. Create one `PublishedSignalSeed`-typed .ts candidate per problem plus independently typed `PublicationSeed` records with pinned skill URLs. After merged PR #179, write **`recommendations:`** (plural), not `remediation:`, as contextual options and tradeoffs rather than a repair-agent implementation prompt. Rename older candidate keys without gratuitously rewriting content; keep extraction work inside the assigned `new skills/<source-key>/`.
5. Write source-scoped provenance, complete coverage notes, per-candidate evidence, internal overlap and exclusions. Verify official/employee affiliation; for company-affiliated sources create **source-local candidate-to-company-set membership proposals** using canonical `company-*` slugs when they exist. For recognized influential authors propose unregistered **Legends** sets with justification. Run appropriate static/schema checks and report exact commands/results.
6. No full-copy third-party source trees in mergeable diff; don't add vendor source text verbatim. No DB writes, no migrations or live set registrations.
7. Commit and push to this PR **without creating another PR, without marking ready and without merging**. Summarize counts and remaining concerns in this PR.

## Explicit sequential post-extraction reviewer task

A **new chat** may receive one existing source PR number and explicit authorization to complete **editorial review, corrections, semantic deduplication and merge**. In that task, the agent serves as the integration reviewer for that child PR, superseding only the extraction-stage rule forbidding source-agent merges. This never authorizes production database mutations, premature global registrations, or merging integration parent #160 to `develop`.

The reviewer must inspect the selected PR's actual head, original pinned source snapshot, complete candidate set and source-local provenance, then independently read the **latest** integration parent HEAD and all canonical skills. PR #179 has already merged: the canonical authoring key is `recommendations:` (plural); rename any old candidate `remediation:` property before validating and merging.

For **every** candidate, record an explicit decision `NEW`, `DUPLICATE`, `ENRICH`, `REJECT` or `HOLD`, including matching canonical signal slug and evidence where applicable. Use indexed/targeted search then inspect plausible matches; compare actual engineering failure mechanisms, not just names. `DUPLICATE`/`ENRICH` must preserve canonical signal identity while recording and, where authorized, applying the supporting-publication and company/Legends associations. If a canonical record is DB-only and no authorized safe write tool exists, record the exact pending update as a blocker; do not falsely claim a source is attached. Keep source-local staging free of duplicates slated for new imports.

Only after issues are addressed, verify the current branch diff, check for upstream source copies, reconcile citations/sets, run the applicable CI/types/tests, and merge **this child PR** into the current integration parent if safe. Do not rewrite parent history, force merges past failing gates, or perform production DB imports. Report what was actually applied vs staged.

## Local DB Curator handoff after PR #159

`tools/db-curator` is present on the integration parent after merging `develop`. It **does not discover source candidate `.ts` files**. The reviewer must retain schema-typed `PublishedSignalSeed` / `PublicationSeed` files for editorial traceability, **then** prepare the reviewed, source-local, portable JSON queue defined in `new skills/DB-CURATOR-HANDOFF.md`.

For every accepted candidate, map `NEW` to `signals/insert/<slug>.json`, `ENRICH` to a partial `signals/update/<canonical-slug>.json` when content really changes, and `DUPLICATE` to **no signal insertion**. Add relevant publication records only if absent, then source associations using `signal_publications/insert/<unique-key>.json` (`signalSlug`, `publicationSlug`); prepare reviewed `signal_set_members` links analogously. Remove importer-only fields (`supportingPublications`, `provenance`, `setSlugs`) from strict curator signal JSON. Use `recommendations` (plural).

The source PR should commit these approved JSON handoff files under its assigned `new skills/<source-key>/curator-handoff/pending/` directory. The **actual MCP queue** at `tools/db-curator/pending/` is ignored by Git and readable only on the operator's local filesystem; no branch or PR commit automatically populates it. An operator/authorized local agent must explicitly copy the selected reviewed files to the actual queue and call `list_pending_changes` and `preview_changes`. Only a separately authorized `apply_changes` call with the returned `planId` changes the database; don't apply as a side effect of editorial PR merge. For removing links (not entities), the separate `relationships/` mechanism requires real UUIDs; don't confuse it with slug-based link inserts.

Read-only current catalog deduplication: prefer `query_entities({mode:'generate', indexes:['signals__deduplication']})`, then bounded `query_entities({mode:'page', index:'signals__deduplication', limit:...})`, and `get_entity({table:'signals', entityId:<UUID>})` for plausible matches; independently compare source candidates already in the integration branch. Snapshot exports are not live—regenerate after applied DB writes. If a prospective link already exists or publication identity is duplicated, resolve it before enqueueing. **Prepared queue files count as a finished, explicitly pending catalog handoff**, not as a claimed DB mutation; a child PR may merge without production database writes when all editorial decisions and reviewed staging are complete.

## Integration reviewer workflow (owner of merges)

1. Choose one completed child PR, keeping others draft; **review the actual diff** and check it stays inside its assigned source folder.
2. Confirm pinned SHA, skill coverage, license and direct versioned publication links. Sample source passages and verify every candidate is grounded and independently written. If the original source leaves `consequences` underexplained, permit targeted research to substantiate the causal mechanism; verify nontrivial supplemental claims against their sources. Do **not** require a publication entry for every consulted article: retain only nonredundant, materially supporting citations and keep optional research notes in source-local provenance.
3. Validate each candidate against `signal-requirements`: self-contained investigation, applicability/context, evidence criteria, conditional risks, **recommendations** and exceptions; inspect all fields/taxonomy and independent copyright-safe wording. Reject unsupported or non-problem text, not candidates merely judged insufficiently important; actual value is learned from statistics.
4. Perform **semantic deduplication** against (a) Matt Pocock candidates, (b) already-integrated source PRs and (c) existing Iron Bro catalog. Use a compact index or targeted catalog search to shortlist; then open only the potential matches. **NEVER bulk-read ~780 existing signal files**. Similar titles are not proof of a duplicate; identical failure mechanism and detection/applicability are decisive.
5. For each candidate assign one decision, recording mapping in a review table/file **within the source PR**:
   - `NEW`: distinct actionable problem; accept this candidate after validation.
   - `DUPLICATE`: existing signal already expresses it; do **not** create a second signal. Attach new skill as `supportingPublications` on the canonical signal at a later permitted integration/import step. If the source adds no substantive insight, the link alone is sufficient.
   - `ENRICH`: a duplicate contains genuinely new detection, applicable contexts, risks, exceptions or recommendations; improve the **canonical** signal while retaining its identity, then add its publication.
   - `REJECT`: no identifiable problem, unsupported source claim, incoherent or uninvestigable text; not an unsupported prediction of low statistical value.
   - `HOLD`: uncertainty requires explicit owner decision; don't silently merge it.
6. Review and reconcile source-origin **company and Legends memberships**. For any DUPLICATE/ENRICH outcome, associate the **existing canonical signal** with the newly cited publication and justified organization/Legends set (no duplicate signal row). Reuse existing canonical company set slugs. Only after approval create new company/Legend sets with proper type assignment and registry/importer changes; never invent UUIDs.
7. Do not import candidate duplicates. Ensure every accepted source publication is uniquely identified by canonical URL; reuse publication records where the URL already exists. Source authors are not reporter profiles. No DB-generated UUIDs/indexes.
8. Record exactly which source SHA was actually analyzed, candidate counts and outcome (accepted/new/duplicate/enriched/rejected), and update the global source review registry (PR #161 or its merged successor) **serially** as integrations complete. Do not let parallel agents edit that shared file.
9. When the child has no remaining unacceptable candidates/source copies and the outcomes are recorded, merge child into the integration parent; use standard repo merge policy and avoid unnecessary history rewriting.
10. **Before merging the integration parent to `develop`**, remove temporary `new skills/metapokok/source-skills/` (PR #160 merge blocker), check all child source copies are absent, reconcile canonical bibliographic slugs, validate trusted registries/imports as explicitly authorized, and run applicable CI/type/schema checks. Do not execute database imports without owner authorization.

## Guardrails

- Candidate PR != production import; a typed TypeScript seed is not automatically loaded by the DB importer.
- No invented source attribution, compatibility guarantees, author's approval, or causal certainty.
- Every signal must independently support a coding agent's **hypothesis investigation and human explanation**; it is not a final finding or a repair prompt. Never reference other signals by ephemeral ID/code in its text.
- Contributors can work simultaneously **only in separate folders**. If the parent branch moves, review GitHub PR base/diff carefully and rebase/merge the parent only if necessary for conflicts; never replace someone else's changes.
- All source licensing must be checked individually, particularly repositories aggregating community-contributed skills and repositories with per-directory licenses.
- Prefer an accurate, small catalog with rich supporting publications over inflated duplicate signal counts.

## Source queue

`new skills/REVIEW-QUEUE.json` records **observed upstream HEADs on 2026-12-06** before starting work. Each source agent must create its own `new skills/<source-key>/SOURCE-REVIEW.json` with the **actual analyzed snapshot**. Unreviewed queue entries must not be called completed reviews.

## Owner clarification: integration deduplication is mandatory before subsequent child merges

**Scope:** the integration reviewer is responsible for duplicates among all known source-candidate records in the integration parent and the new child PR, **not for the existing PostgreSQL catalog**. Live DB deduplication is delegated to a separate agent and must not block merging a source-ready child PR. CI need not be awaited when owner authorizes immediate merge.

1. Compare each new source candidate's **engineering failure mechanism** against the complete current integration candidate index and inspect likely full matches. Do not over-merge distinct mechanisms simply because they share terminology, consequences or recommendations.
2. For a confirmed duplicate, **keep one stable canonical signal file** (normally the earlier integration candidate). Delete the redundant new source `candidates/<slug>.ts` file and its registry import, preserve any valuable investigative detail in the canonical signal, and **union all supporting publication slugs** in its `supportingPublications` array. Bibliography metadata stays in its original source's `publications.ts`.
3. **Retain source-based test-set membership across aliases.** Every source's proposed set/attribution manifest must refer to the canonical slug, even if the canonical file lives in another source folder. For a registered company set stage the correctly remapped `signal_set_members` relation. For unregistered Legends or other proposed sets, preserve the canonical memberships in the draft `signal-set.ts` and attribution document; never silently register a set.
4. Reconcile the source's tracked `tools/db-curator/handoffs/<source>/pending/`: **remove** the duplicate `signals/insert` draft, **move/remap** supporting `signal_publications` and existing-set `signal_set_members` slug-pair proposals to the canonical slug. Ensure manifests, candidate indices, counts, validators and source review documents contain no dangling imports or stale pending paths. No live MCP queue operations or DB writes are implied.
5. Log decisions in `new skills/INTEGRATION-DEDUPLICATION.json`. Remain transparent that catalog-wide DB deduplication is deferred; do not describe remaining candidate files as guaranteed novel against PostgreSQL.

Current integration source-level ledger: **142 originally staged candidates → eight confirmed merges → 134 unique current candidate files**. This is not a count of database-published signals.
