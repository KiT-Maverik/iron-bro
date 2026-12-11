---
name: working-with-signals
description: Lifecycle procedures to create, revise, cite, merge/deduplicate, retire, or remove Iron Bro signals without losing canonical identity or bypassing review and schema validation.
---

# Working with Iron Bro signals

This is the **operational** skill. The single normative content standard is `./signal-requirements.md`. Apply the standard to any new or edited signal. Do not restate/redefine the requirements here.

**External-source intake, typed publications and repository HEAD snapshots:** use `./processing-external-sources.md`.

**A signal is an investigation hypothesis, not a confirmed finding or a repair-plan prompt.** The current schema field `recommendations` (plural, renamed from `remediation` in PR #179) contains **contextual recommendations**, not a prescription to alter the target codebase. Separate catalog editing from running reviews on users' projects and from executing fixes.

## Locate and validate the current contract

1. All newly authored or edited signal fields must use `recommendations:` (plural). Rename older draft `remediation:` keys during review; only the trusted importer may normalize unchanged historical catalog seeds. Read current `db-migrations/types.ts` (`PublishedSignalSeed`), `shared/db/src/schemas/signalAuthoring.schema.ts` (`SignalAuthoring_Schema`), `shared/db/src/schemas/publication.schema.ts` (`PublicationSeed_Schema`), `shared/db/src/constants/signal.constraints.ts`, and the trusted importer API before authoring. Paths and contracts can change; never guess generated IDs or promise an untested import.
2. Build draft candidates using `recommendations:` as one default-exported TypeScript `PublishedSignalSeed` per independent problem with proper ESM imports; `supportingPublications` contains publication slugs, **not full URL objects**.
3. Create/reuse separately typed `PublicationSeed` records for each genuine cited source. Preserve durable source URL, original repository and pinned SHA (or verified book/chapter provenance).
4. Evaluate editorial compliance against `./signal-requirements.md`, then run available type/schema checks. State what actually ran; passing TS alone does not prove semantic quality.
5. Do not register draft candidates as published or execute DB migrations/imports without the owner-authorized import step.

## CREATE from skill, article, book, or review

1. Pin and record source identity and exact version/date; check per-document licence when relevant.
2. Read enough material to understand each candidate's **engineering problem**, not merely the source title. Extract distinct hypotheses; a source may yield zero candidates.
3. Write independently: don't copy or slightly rephrase source wording. Summarize technical ideas in the agent's own coherent investigation instructions. Add verifiable publication links and book chapter/section provenance when the source supports it.
4. Each candidate must independently explain applicability, what to inspect, conditional risks, allowable exceptions, and potential **recommendations** (not implementation plan). Avoid deliberately short placeholder text and avoid unnecessary text inflation.
5. Stage in the assigned source folder with coverage, exact source SHA and a list of source-to-candidate evidence. No bulk vendor source snapshots in the merge-ready diff. No live database writes.

## EDIT / ENRICH a canonical signal

1. Retrieve the signal by its stable slug or trusted identity, and inspect the whole current canonical record. Verify its source links and established classification before editing.
2. Identify the **specific new information** from the source: a detection criterion, exception, applicability condition, causal risk, explanation or recommendation. Improve only the relevant fields. Don't silently substitute one problem for another or overwrite richer text with a shorter generic summary.
3. Preserve stable canonical identity, attribution, existing correct source associations and any user/agent statistics. Recheck content requirements and supporting publications. Don't embed changing catalog IDs or other signal codes in prose.
4. Author a reviewed typed change; apply via the authorized trusted mechanism only after conflict/revision checks. Do not claim a database row was updated merely because a seed file changed.

## DEDUPLICATE / MERGE candidate signals

**Deduplication is a catalog editorial operation, not a quality or usefulness criterion of a standalone signal.** Do not require all extraction agents to read the entire ~780-record catalog. The designated integration reviewer coordinates it.

1. Retrieve a **compact index or targeted search** for likely matches (category/area/title/summary/slug). Read full records **only for plausible matches**; compare underlying engineering mechanism, inspection criteria, applicability and risk. Similar names alone do not prove identity; different names do not prove novelty.
2. Assign one recorded decision per candidate: **NEW** (distinct issue), **DUPLICATE** (canonical content already sufficient), **ENRICH** (existing issue gains genuinely new information), **REJECT** (no defensible independent engineering issue or unsupported source claim), or **HOLD** (unresolved).
3. For DUPLICATE, keep the existing signal and associate the new **supporting publication**, ideally with the version-pinned source URL; don't create a second row. If extra content is useful, treat it as ENRICH, and update the canonical signal's specific fields plus publication.
4. For ENRICH, retain canonical slug/identity and historical review statistics. Reconcile publication slugs/URLs to avoid duplicate bibliography records. Preserve all correct prior source links.
5. Reject only on grounded editorial/contract problems, not on an unproven opinion that the issue is too rare or not "meaningful". **Observed signal usefulness and performance belong to user feedback/statistics**, not to content gating.
6. Record original candidate slug, selected canonical slug (editorial metadata only), decision and reason; never place another signal's ID/code inside the signal text. Merge source PRs serially after review to avoid parallel writes to the same canonical signal.

## RETIRE / DELETE / REMOVE

1. Distinguish removing an **unpublished candidate**, a **source-set membership**, a **publication association**, and deleting a **published database record**; these are separate operations with different consequences.
2. For a duplicate unpublished candidate: remove it from staging candidate exports and draft-set membership, document its canonical target in editorial review metadata, and keep its source in the canonical signal's bibliography as appropriate.
3. For an obsolete source or unsupported claim: revise or remove just the affected provenance/publication relation when warranted, preserving other valid evidence. Do not erase historical attribution without evaluating why it was recorded.
4. For a published signal, **require explicit owner approval** before destructive deletion. Inspect any review sessions/reports/statistics/memberships and foreign-key behavior first; favor a non-destructive archival/unpublish path if it exists and preserves integrity. Never assume such a mechanism exists without verifying current schema.
5. Don't delete records to force better statistics, merge distinct problems based only on low ratings, or erase outcome history without explicit decision.
6. Commit/review the actual migration/typed change and run integrity checks if authorized; report precisely what was deleted, detached, retained or only proposed.

## Evaluating candidate submissions

- **Structural contract:** TS/authoring schema, category/area rules, valid facets, correct required fields, publication linkage and attribution.
- **Semantic completeness:** independently readable problem hypothesis, where/how to investigate, contextual acceptability, conditional consequences, human-oriented explanatory context, recommendations not repair script, and concise but substantive writing.
- **Source integrity:** what was actually consulted, fixed version/chapter, original independent prose, appropriate linking and no unlicensed copying.

An AI-based content review is useful but is not proof that a signal is correct or important. **The reviewing agent decides whether the suspected issue exists in the target project later**, according to evidence; the catalog signal never pre-asserts the result.

## Local DB Curator MCP handoff (merged PR #159)

The new **local** DB Curator consumes validated **JSON queue operations**, not TypeScript `PublishedSignalSeed` exports. Keep TypeScript candidate files and `PublicationSeed` sources for authoring, review and provenance. After semantic deduplication, construct a separate, reviewable handoff **only for approved NEW/DUPLICATE/ENRICH outcomes**, following [`new skills/DB-CURATOR-HANDOFF.md` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/DB-CURATOR-HANDOFF.md) and the actual `tools/db-curator/src/schema.ts`.

- A NEW signal becomes `signals/insert/<slug>.json`. An ENRICH becomes a **partial** `signals/update/<canonical-slug>.json`; a publication-only DUPLICATE has **no** signal insert/update.
- Strip `supportingPublications`, source-local provenance, set membership metadata and importer-only fields from the strict signal entity JSON. Create/reuse publication entities separately and attach by slug-pair via `signal_publications/insert/<unique-key>.json`. Likewise use `signal_set_members/insert/<unique-key>.json` for reviewed set memberships. These relations can resolve freshly inserted entities in the **same selected transactional batch**.
- Source PRs version the proposed handoff under `new skills/<source-key>/curator-handoff/pending/...`; `tools/db-curator/pending/` is **Git-ignored and local-only**. No PR merge automatically exposes source TS or staged JSON to the running MCP.
- On the authorized local machine, select and materialize the reviewed JSON into the actual queue, validate with `list_pending_changes` and read-only `preview_changes`, then perform `apply_changes` **only after separate explicit approval of the database and plan**. Never claim that staged JSON has already been applied to a database.

## Concurrency and source extraction

Source agents work in separate PR folders, pin upstream SHA, and do not mutate catalog/global registries. Integration reviewer performs selective dedup and merges serially, guided by [`new skills/INTEGRATION-PROTOCOL.md` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/INTEGRATION-PROTOCOL.md). The older `./writing-signal.md` remains a compatibility entry point for already assigned source PRs.
