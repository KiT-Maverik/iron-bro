# Signal migration — integration control plan

> Coordination only. This branch initially contains **no converted signal records**, does not write to PostgreSQL and does not assign numeric category codes.

## Immutable source snapshot and assignments

- Repository: `KiT-Maverik/iron-bro`
- Source commit: `8d89542d808ed19501e1392f04f0e4ddb5581e41` (`develop` at planning time)
- Integration branch: `integration/signal-seed-migration-20261203`
- Exact inventory: **759 signal Markdown documents**. 704 conventional `<ID>.md` documents and **55** slug-named Refactoring.Guru documents with `id` front matter. **13 reference/tracker Markdown files are excluded**.
- Eight disjoint agent assignments, grouped by existing source directory to preserve closely related documents. Every assigned path is listed literally in the JSON manifest and belongs to **exactly one** agent.
- Agents must not silently include new documents added after the pinned commit. Future additions require an explicit manifest update in a separate approved assignment.
- Canonical machine-readable source of truth: [manifest.json](manifest.json).

| Agent | Documents | Assigned legacy source groups | Immutable assignment |
|---|---:|---|---|
| 1 | 94 | `clean-code`, `context`, `reliability` | [agent-01.json](agent-01.json) |
| 2 | 95 | `code-complete`, `documentation`, `frontend`, `philosophy-software-design` | [agent-02.json](agent-02.json) |
| 3 | 95 | `database`, `mcp`, `observability`, `refactoring-guru` | [agent-03.json](agent-03.json) |
| 4 | 97 | `performance`, `software-engineering-google`, `testing`, `types` | [agent-04.json](agent-04.json) |
| 5 | 96 | `ai-engineering`, `architecture`, `backend`, `clean-architecture`, `code-forensics` | [agent-05.json](agent-05.json) |
| 6 | 94 | `antipatterns-1998`, `api`, `ci`, `sql-antipatterns` | [agent-06.json](agent-06.json) |
| 7 | 94 | `dependencies`, `legacy-code`, `security`, `skills` | [agent-07.json](agent-07.json) |
| 8 | 94 | `corporate-articles`, `designing-data-intensive-applications`, `github`, `tooling`, `ub-mode` | [agent-08.json](agent-08.json) |

## Work status (integrator updates after verification)

- [ ] Agent 1: **94** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 2: **95** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 3: **95** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 4: **97** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 5: **96** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 6: **94** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 7: **94** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] Agent 8: **94** assigned; child PR: _not opened_; independent editorial review: _not started_; blockers: _pending_.
- [ ] All child PRs independently reviewed and integrated without overwriting neighboring work
- [ ] All global ID collisions and taxonomy issues resolved through approved decisions
- [ ] Final dry-run validation completed; import deployment remains a separate explicit step

Source documents are read-only reference material during this migration. Existing IDs, source attribution and citations must not be casually rewritten. The primary deliverables are **reviewed, typed TypeScript seed files**, not lengthened copies of the Markdown.

## Child PR contract

Invocation: **`do PR 85 your agent N`**, where N is 1–8. For example, `do PR 85 your agent 1`.

1. Read the parent integration PR description, this document, `manifest.json`, **only your** `agent-0N.json`, the repo's `signals/KNOWLEDGE-CONTRACT.md` and current DB types, taxonomy, seed conventions and applicable agent instructions. Review earlier comments and other agents' known blockers.
2. Branch **from the integration PR head**, using `work/signal-migration-agent-0N` (or a unique equivalent). Create a **Draft child PR with `base=integration/signal-seed-migration-20261203`**, not `develop` or `main`. Reference the integration PR and your manifest. Do not write to the integration branch directly.
3. Work **exclusively** on your manifest's source files and generated `db-migrations/signals/**` outputs. Other source documents may be read for de-duplication; do not edit their outputs or any shared DB/schema/API/taxonomy/seed-set files. If an issue crosses an assignment boundary, record it on the child PR and parent issue/PR; the integrator arbitrates.
4. For **every** assigned source document, inspect front matter **and the entire body**, independently review and improve the technical content, classify under new taxonomy, verify sources, and materialize one typed seed. The manifest is a checklist, not an invitation to perform automated text reshaping.
5. Commit incremental batches, keep a persistent child PR checklist/progress tally, add actionable blocking comments for unresolved cases, run available quality checks, and retain Draft status. **Never auto-merge** the child or parent.
6. An independent reviewer/integrator evaluates content and validation before any child PR is marked ready/merged into the integration branch. Preserve the parent source snapshot; coordinate with the integrator if upstream changes after your branch point.

## Output conventions and exact DB model

For `signals/<folder>/<subfolder>/<original>.md`, create exactly one default-exported record at `db-migrations/signals/<folder>/<subfolder>/<original>.ts`. Match file casing, nest level and original basename; do not name output files by a newly guessed category or code. Optional out-of-schema notes belong **next to it** as `<original>.notes.md`.

The seed is **typed by the real canonical DB insert contract**, e.g.:

```ts
import type { Signal_Insert } from '../../../shared/db/src/tables/signal.table.js';
// Relative depth depends on the source's nested directory.

const signal = {
    id: 'EXISTING-SOURCE-ID',
    name: 'Specific issue name',
    summary: 'Specific conditional engineering risk',
    source: 'ai',
    category: 'maintainability',
    areas: ['types'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Underlying mechanism ...',
    consequences: 'Concrete, causally linked outcomes ...',
    detection: 'Observable code evidence, verification and false-positive gates ...',
    remediation: 'Proportionate options and verification ...',
    exceptions: 'Cases where retaining the design is justified ...',
    supportingPublications: null,
    reporter: null,
} satisfies Signal_Insert;

export default signal;
```

**This is a shape example, not a real signal to add.** Compute the relative import path for each output's directory (consult existing `db-migrations/books` and `db-migrations/signal-sets` examples). **No newly invented interfaces, parallel enums, JSON-only seed objects or custom runtime metadata.** Follow `Signal_Insert` from `shared/db/src/tables/signal.table.ts` and `SignalAuthoring_Schema` from `shared/db/src/schemas/signalAuthoring.schema.ts` as the authoritative insert-time validation. The eventual importer (not part of agent assignments) will call `SignalAuthoring_Schema.parse(seed)` and reject missing required fields, invalid enum values or attribution ambiguity. Include every content field with substantive prose; do not auto-fill a required field with a placeholder. Database-managed timestamps and user-account FK fields should not be invented.

The legacy `signals.id` DB primary key remains `text`. `SignalCategoryCode` supplies **prefixes only**; a DB-assigned public sequence/code is a different pending feature. **Never allocate `ARC-001`/`AIE-001` etc. on your own, never rewrite legacy IDs solely to remove collisions, never silently drop a record.** A record with a colliding legacy ID is still an independently reviewed seed candidate but must be marked as **blocked for import** until the integrator explicitly resolves its unique DB identity.

## Taxonomy and applicability

Use the current `shared/db/src/constants/signal.constraints.ts` as **the only canonical enumeration source** (currently 13 categories and 23 areas); it also defines `SignalCategoryCode` and `signalCategoryCodeByCategory`.

- **Exactly one `category`** representing the primary causal problem class, not the folder it came from or every consequence: `ai-engineering`, `architecture`, `code-quality`, `maintainability`, `correctness`, `security`, `performance`, `reliability`, `test-quality`, `accessibility`, `user-experience`, `observability`, `engineering-efficiency`.
- **One or more `areas`** describing where to inspect. Use precise areas such as `api`, `backend`, `frontend`, `database`, `tests`, `ci-cd`, `types`, `mcp`, `prompts`, `agent-skills`, `agent-context`, `agent-workflows`, `rag`, `agent-personas`, `model-integration`, `dependencies`, etc. `cross-cutting` must appear **alone**, only when genuinely no specific area is applicable. Do not over-tag every surface merely because the risk might occur anywhere.
- **AI Engineering** is a real category, not a synonym for every AI-facing area. For example an auth breach in an agent flow may be `security` + `agent-workflows`; a genuinely AI-unique orchestration failure may be `ai-engineering` + `agent-workflows`.
- **Code Quality** is not an indiscriminate fallback; distinguish maintainability, correctness, performance, security and architecture. `types` is an **area**, not a category. `skills`, `context` and `mcp` source folders do **not** imply a `category`.
- Interpret `languages`, `frameworks`, `architectureStyles`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments` independently and based on applicability evidence. Use `['agnostic']` **only** for a proven generality where supported; an empty list means unknown/unclassified and never “automatically universal.”
- If classification is genuinely ambiguous or the allowed taxonomy fails: use the **least misleading supported** classification if defensible, raise a clearly labeled taxonomy proposal to the parent PR with exact affected paths/reason, and do **not** add/rename enum values or invent `other` as a catchall. If none is defensible, flag the record blocked rather than misclassifying.

## Individual signal content review (substantive, not formatting)

Every record must enable a code-review agent to **recognize → locate → investigate → gather evidence → distinguish false positives → assess significance → recommend proportionate remediation → recognize legitimate exceptions**. User/project owner decides whether to change code.

1. **Name / summary:** accurate, specific and self-contained; define a repeatable, inspectable engineering mechanism, not a one-off model mistake or an unconditional rule.
2. **Problem:** causal engineering defect, conditions that produce it, affected responsibility/boundary, and distinction from legitimate alternatives; no restatement of the heading.
3. **Consequences:** concrete effects with explanation of *why/how* they follow, no unsupported severity, performance or security claims.
4. **Detection (highest priority):** actual code/config/test artifacts to inspect, discovery procedure, confirmatory evidence, contextual gates, significance criteria and explicit false-positive tests. A superficial metric (file length, number of arguments, syntax, naming, existence of a dependency) is never proof by itself.
5. **Remediation:** choices and trade-offs, preserve behavior and compatibility, migration/rollout risks where relevant, tests or checks to verify the outcome, avoid overengineering; don't just mention a pattern or link.
6. **Exceptions:** concrete valid intentional designs and situations where a fix has insufficient value or introduces worse risks; not generic boilerplate.
7. **Examples:** use precise contrasting examples only when they significantly improve diagnosis or remediation. No decorative code examples, ungrounded claims or encyclopedic expansion.
8. **Bibliography:** open original supporting publications when reasonably available, verify URLs/titles/attributions and fidelity, distinguish author assertions from additional editorial analysis. Never invent a publication or pretend to have read an inaccessible full book. If source access is blocked, report the limitation on child PR; retain honest existing citation only when still valid.
9. **Cross-catalog overlap:** compare nearby and relevant signals across the *entire* inventory (read-only outside assignment). Distinguish actual duplicate root causes from narrow variants with independent detection. Flag collisions or duplications for integration; do not delete or rename stable signals unilaterally.
10. **Source/provenance:** preserve `source: human|ai` and consent-bound `reporter` accurately; no inference of a personal reporter from an article author or the company. `supportingPublications` must be actual `{title,link}` records or explicit `null`, never omitted or `[]`.

Be concise but sufficiently rich that an unfamiliar agent can apply the signal independently without opening the original reference. Re-read each signal after writing the TS seed; a template-complete one-liner does **not** pass.

## Mandatory independent 15-question quality gate

After writing a seed, reread **that individual seed** (not just a representative sample) and record a pass or actionable blocker for each applicable criterion:

1. Is the actual engineering mechanism accurate, causal and unambiguously defined?
2. Can another agent recognize and **locate** the questionable implementation in a real codebase?
3. Are there concrete, repeatable investigation steps?
4. Is the required confirming evidence explicitly distinguished from suspicion?
5. Are realistic false positives and appropriate counterexamples covered?
6. Are the consequences technically meaningful and causally explained?
7. Does the seed show when remediation is worthwhile versus unnecessary?
8. Are specific, proportionate remediation options supplied?
9. Are there adequate instructions on **when not to refactor**?
10. Are supporting publications correctly cited/interpreted (or are verification limits clearly recorded)?
11. Are `source`, `category`, `areas` and technology applicability accurate and defensible?
12. Is the seed self-contained for an unfamiliar consuming agent?
13. Is it semantically distinguishable from related signals in the whole catalog?
14. Is its content informative rather than padded, generic or repetitive?
15. Does it satisfy the live `Signal_Insert` contract, `SignalAuthoring_Schema` and Iron Bro knowledge/evidence rules?

**A checked template is not completion**: fix and reevaluate if any criterion fails. A blocked criterion must have a concrete child PR comment naming the file and the missing verification or decision. The independent reviewer repeats this gate before a child PR is accepted.

## Out-of-schema Markdown notes (mandatory where applicable)

When a source has substantive annotations **not representable in `Signal_Insert`** (e.g. `Publication attribution`, employer/author, incident-scope notes, finding origin, methodological caveats, historical IDs, conversation context), preserve them in an adjacent `<stem>.notes.md`. The note must state:

- Source: exact original Markdown path and original ID (and relevant source heading / front-matter key);
- Original annotation content, with context and links preserved (not silently lost or repackaged as structured reporter attribution);
- What the annotation **means** and whether its claim is verified, source-attributed or merely an editorial note;
- Why it is intentionally **outside** the canonical seed object, including any unresolved interpretation or verification work.

If there is no meaningful extra annotation, do not manufacture an empty notes file. The original Markdown remains intact. **Do not add synthetic schema fields such as `employer`, `originCompany`, `basis`, `legacyId`, `agentNotes` to the typed seed.** Do not infer that a corporate publication establishes a real production defect at the employer.

## Delivery / independent quality gate

Per assigned source file: [ ] fully read [ ] technical review [ ] diagnosis/FP safeguards [ ] remediation/exceptions [ ] metadata + category/area [ ] sources checked or limitation recorded [ ] overlap checked [ ] typed TS seed [ ] provenance notes if warranted [ ] final reread/validation.

After finishing, the child PR description must report **assigned / processed / emitted / no-edits-needed / substantively enriched / blocked / notes-created / publications-verified / inaccessible / overlaps identified**, plus changed-file paths and commit SHAs. Provide links to blocking comments for every unresolved ID, taxonomy or citation issue. Report precisely which commands were run (TypeScript, Zod validation, tests, lint, source-inventory checks). Never mark an unexecuted gate as passed. The integrator performs an **independent second review** of all child PRs and can return weak signals for substantive rewrite. Do not mark ready, merge or deploy until approved.

Integration acceptance checks:
- [ ] Exactly **759** assigned source paths accounted for exactly once; all 8 manifests fulfilled, no unapproved extras, no accidentally dropped source record.
- [ ] Exactly one canonical typed seed per reviewed source, with independent `SignalAuthoring_Schema` validation; any unresolved blocking seed explicitly excluded from import readiness rather than silently omitted.
- [ ] One valid category and ≥1 valid area for every seed; `cross-cutting` exclusive; clear topical taxonomy gap feedback.
- [ ] All generated data uses the current `Signal_Insert` shape and none of the 13 documentation-only Markdown files become fake signals.
- [ ] Duplicate/collision check on **source IDs and final DB IDs**, especially the nine known `CA-001`…`CA-009` pairs between Clean Architecture and Corporate Articles. Resolve by an **explicit user/integrator-approved ID policy** before DB insertion.
- [ ] Publications faithfully attributed and link-validated to the extent available; source verification limitations explicitly listed.
- [ ] Out-of-schema annotations preserved as adjacent Markdown notes with origin and significance.
- [ ] Per-signal diagnostic guidance is substantive and has an independently checked false-positive gate; cross-agent overlap is reviewed.
- [ ] **No seed import, live DB writes, enum/schema alterations, signal-set backfill or public code-number allocation** performed by the 8 worker agents.
- [ ] After all approved child merges, a separate integration/import task may resolve ID policy, curate `signal_sets.signalIds` based on supporting publications, implement a loader, validate atomic inserts/upserts and rehearse a dry run against a disposable DB. The integration PR **must not** be merged to `develop` until all editorial and structural gates pass.

## Known integration blockers at kickoff

The pinned inventory contains **9 duplicated legacy ID strings**: `CA-001` through `CA-009`, each used by both `signals/clean-architecture` (Agent 5) and `signals/corporate-articles` (Agent 8). This is an existing catalog issue, not a reason to silently omit either signal or assign a new public ID. Alert the parent PR as soon as they have been reviewed. Also confirm that the future PostgreSQL numeric public code design and any pre-existing linked IDs won't be destabilized by reconciliation.

**Deferred scope:** source-based signal-set membership and DB importer, future `SignalCategoryCode` + sequence allocation, schema changes, migration of historical review/check foreign keys, and unrelated open PRs. These are distinct explicit integration decisions, not worker-level tasks.
