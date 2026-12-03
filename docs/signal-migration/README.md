# Signal migration — integration control plan

> Coordination only. This branch initially contains **no converted signal records** and does not write to PostgreSQL. Worker seeds are source content only: the database will generate published signal UUIDs and category-specific numeric indexes after [PR #86](https://github.com/KiT-Maverik/iron-bro/pull/86) is implemented and merged. PR #87 is already merged; PR #88 (Signal Set slug registry and database-owned UUIDs) and PR #86 must be implemented, merged and synchronized before worker assignments begin.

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
- [ ] Every seed omits DB-generated `id` and `index`; category-code and Areas schemas validated; taxonomy gaps resolved
- [ ] Every signal has evidence-backed typed Signal Set slug memberships (zero, one or many), and the author aggregate is resolved once from book-set memberships
- [ ] Import/dry-run verification proves each inserted signal gets a distinct DB UUID and atomic per-category index; actual deployment remains separate

Source Markdown documents are a frozen, read-only **provenance snapshot**. Legacy front-matter IDs (including collisions) do not become new primary keys, and their category-like prefixes are not authoritative. In the **derived seed**, agents may correct names, summaries, categories, areas and technical content, but **must not assign UUIDs, numeric indexes, or a persisted `code`**. The source manifest path supplies provenance. Never fabricate citations, authorship or reporter consent; never modify another agent's assigned paths. Primary deliverables are **individually reviewed typed TypeScript seeds with evidence-backed Signal Set memberships**, not lengthened copies of Markdown.

## Child PR contract

Invocation: **`do PR 85 your agent N`**, where N is 1–8. For example, `do PR 85 your agent 1`.

1. Read the parent integration PR description, this document, `manifest.json`, **only your** `agent-0N.json`, the repo's `signals/KNOWLEDGE-CONTRACT.md` and current DB types, taxonomy, seed conventions and applicable agent instructions. Review earlier comments and other agents' known blockers.
2. Branch **from the integration PR head**, using `work/signal-migration-agent-0N` (or a unique equivalent). Create a **Draft child PR with `base=integration/signal-seed-migration-20261203`**, not `develop` or `main`. Reference the integration PR and your manifest. Do not write to the integration branch directly.
3. Work **exclusively** on your manifest's source files and generated `db-migrations/signals/**` outputs, including a typed `signalSetSlugs` export per seed. Use the one canonical registry from #88, **not IDs** from set seed files; never edit shared set files, the registry or another agent's output. Other source documents may be read to identify overlap or references. Escalate cross-assignment issues to the child and integration PRs.
4. For **every** assigned source document, read front matter **and the entire body**; substantively review and enrich it, classify with the **new category-code enum** and Areas, verify sources, and materialize one typed seed with **no `id` or `index`**. Independently select **zero, one or many** justified existing Signal Set slugs typed by SignalSetSlug; export `[]` explicitly when none apply, never UUIDs. Do not infer set membership from source folders. The manifest is a checklist, not an automated text-conversion shortcut.
5. Commit incremental batches, keep a persistent child PR checklist/progress tally, add actionable blocking comments for unresolved cases, run available quality checks, and retain Draft status. **Never auto-merge** the child or parent.
6. An independent reviewer/integrator evaluates content and validation before any child PR is marked ready/merged into the integration branch. Preserve the parent source snapshot; coordinate with the integrator if upstream changes after your branch point.

## Output conventions, database-generated identity and Signal Set membership

For each frozen Markdown source, write one individually reviewed typed signal module in the corresponding path under db-migrations/signals and preserve extra historical notes alongside it. Do not edit source Markdown.

**Strict prerequisites:** [PR #86](https://github.com/KiT-Maverik/iron-bro/pull/86) must implement PostgreSQL-generated signal UUID and per-category index plus the three-letter SignalCategoryCode enum. [PR #88](https://github.com/KiT-Maverik/iron-bro/pull/88) must implement the canonical Signal Set slug map, PostgreSQL-owned Signal Set UUIDs, and the complete database-table/generated-field audit. [PR #87](https://github.com/KiT-Maverik/iron-bro/pull/87) (Uncle Bob aggregate) is already merged. **Do not start any of the eight agents until #86 and #88 are implemented, merged into develop, and this integration branch synchronized and validated.** An open Draft task PR does not implement the required type contract.

**Published signal ownership:** id is a DB-generated UUID; index is a DB-generated positive integer allocated atomically within category; category is one author-specified SignalCategoryCode (AIE/ARC/SEC/...); areas and content are authored. There is NO stored composite code: ARC-001 is derived when displayed from category plus zero-padded index. Agents must never set id, index, code, timestamps, trusted account ownership or other server-generated values.

Example ONLY (adjust relative import paths based on each real module):

```ts
import type { Signal_Insert } from '../../../shared/db/src/tables/signal.table.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    // id, index, code: NOT provided by agents.
    name: 'Specific inspectable engineering issue',
    summary: 'Specific conditional engineering risk',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: [],
    languages: [], frameworks: [], runtimes: [], ecosystems: [],
    tools: [], agentEnvironments: [],
    problem: 'Causal mechanism and scope...',
    consequences: 'Concrete causal consequences...',
    detection: 'Code evidence, confirmatory tests and false-positive exclusions...',
    remediation: 'Proportionate fixes, trade-offs and verification...',
    exceptions: 'When the design is legitimate...',
    supportingPublications: null,
    reporter: null,
} satisfies Signal_Insert;

// Separate authoring metadata: one signal can belong to multiple sets.
export const signalSetSlugs = ['clean-code-1e', 'company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
```

For no supported set, still export `signalSetSlugs = [] as const satisfies readonly SignalSetSlug[]`. The named export is **outside** Signal_Insert and typed from the unique canonical registry introduced by #88. The real merged post-#86/#88 contracts take precedence over this illustrative code. If they are not yet available or do not compile without id/index, block and report the issue, never invent UUIDs or relax schemas. SupportingPublications and reporter must be explicitly populated or null as required.

### Legacy IDs and provenance

Original source paths and front-matter legacy ID strings are **source-only provenance**; the 9 CA-001..009 collisions across two directories do not imply collisions in DB-generated UUIDs. Agents must not create old->new UUID maps: the importer associates each manifest source path to the UUID returned by INSERT. Preserve important historical annotations/ambiguities in adjacent .notes.md. Report real semantic duplicates for integration review, not silent omission.

### Signal Set links — every seed, ZERO to MANY

The frozen inventory had 56 sets (21 books, 29 corporate publication sets, 6 standards); merged #87 adds unclebob-signals as the 57th author aggregate. The actual canonical slug registry after #88 is authoritative, including future sets. Do NOT import id constants from Set seed files, do NOT put Set UUIDs or temporary placeholders into signal modules.

- **Cardinality:** one signal may belong to **zero, one, or multiple Signal Sets**; each Signal Set may contain many signals. Output all independently evidenced, **distinct** slugs; [] is valid and must be explicit if none applies.
- **Verification:** inspect supportingPublications, original citations, attribution notes and research mappings. A set is included only when the specific publication/supported source backs this signal. A directory, category, author's employer, brand name, topical resemblance or generic source does not justify membership.
- **Book edition:** include the cited edition(s), not every book discussing the topic. Multiple distinct book memberships are valid when separately supported.
- **Company sources:** company-google means a qualifying Google-published source supports the signal. It does NOT establish that Google had that bug, authored the catalog finding, or endorses Iron Bro. Distinguish GitHub vs Microsoft and AWS vs other Amazon material.
- **Standards:** include only explicitly relevant OWASP/WCAG publication/version, not every standards set for broad security/accessibility problems.
- **Uncle Bob:** agent lists underlying justified Robert C. Martin book slugs, e.g. clean-code-1e, clean-code-2e, clean-architecture, the-clean-coder. The importer computes unclebob-signals as the **deduplicated union**, not an independently manual duplicate membership.
- **No match or missing set:** use [] or propose a new set slug with evidence in the integration PR. Worker agents do not modify shared set definitions or the registry; this avoids conflicts between parallel child PRs.
- **Import:** trusted importer resolves/creates sets from the canonical map and receives their PostgreSQL-generated UUIDs, inserts signals and receives UUIDs, then writes all selected many-to-many links. Unresolved placeholder values can never become FK values or persisted IDs. A source can be linked to multiple sets. Loader implementation is separate from worker authoring.

**Per-source delivery:** one typed default-exported signal and one typed named `signalSetSlugs` export (possibly empty) in every reviewed module. The signal set slug list is metadata outside the canonical Signal_Insert object.

## Taxonomy and applicability

Use the **post-#86** `shared/db/src/constants/signal.constraints.ts` and the DB's exported `Signal_Insert` as the **only canonical source**. There are 13 category-code values and 23 Areas (subject to explicitly approved taxonomy amendments).

- **Exactly one stored `category` code**, representing the primary causal problem, from `SignalCategoryCode`: `AIE` (AI Engineering), `ARC` (Architecture), `CDQ` (Code Quality), `MNT` (Maintainability), `CRS` (Correctness), `SEC` (Security), `PRF` (Performance), `RLB` (Reliability), `TST` (Test Quality), `ALY` (Accessibility), `UXP` (User Experience), `OBS` (Observability), `EFC` (Engineering Efficiency). **Do not put old slug values** such as `'maintainability'` or `'ai-engineering'` in a published DB seed.
- **One or more `areas`** describing where to inspect, e.g. `api`, `backend`, `frontend`, `database`, `tests`, `ci-cd`, `types`, `mcp`, `prompts`, `agent-skills`, `agent-context`, `agent-workflows`, `rag`, `agent-personas`, `model-integration`, `dependencies`. `cross-cutting` stands **alone**, exclusively for genuinely area-independent issues.
- **AI Engineering** is a problem category, not a synonym for all AI Areas: a trust-boundary breach may be `SEC` + `agent-workflows`; a unique agent orchestration mistake may be `AIE` + `agent-workflows`.
- **Code Quality** is not a catch-all: prefer the appropriate `MNT`, `CRS`, `SEC`, `PRF`, `ARC` etc. when the signal has a specific mechanism. `types` is an **Area**, not a category; old folders `skills`, `context` and `mcp` do not imply category or membership.
- `languages`, `frameworks`, `architectureStyles`, `runtimes`, `ecosystems`, `tools`, `agentEnvironments` are independent applicability facets. Use `['agnostic']` **only** when the exact facet genuinely applies regardless of technology where allowed; `[]` means unclassified, never automatically universal.
- If genuinely no category/Area fits, report a concrete taxonomy proposal to the integration PR; do not change shared enums locally or use `other` as a fallback. A non-defensible classification is a blocker.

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
9. **Cross-catalog overlap:** compare nearby and relevant signals across the *entire* inventory (read-only outside assignment). Distinguish actual duplicate root causes from narrow variants with independent detection. **Names and classification may be corrected freely within owned seed outputs, but UUIDs and category indexes are database-owned and must be omitted.** Flag semantic consolidation across ownership boundaries for integration; do not delete another agent's source or outputs.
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

When a source has substantive annotations **not representable in `Signal_Insert`** (e.g. `Publication attribution`, employer/author, incident-scope notes, finding origin, methodological caveats, historically referenced IDs, conversation context), preserve them in an adjacent `<stem>.notes.md`. The note must state:

- Source: exact original Markdown path and original ID (and relevant source heading / front-matter key);
- Original annotation content, with context and links preserved (not silently lost or repackaged as structured reporter attribution);
- What the annotation **means** and whether its claim is verified, source-attributed or merely an editorial note;
- Why it is intentionally **outside** the canonical seed object, including any unresolved interpretation or verification work.

If there is no meaningful extra annotation, do not manufacture an empty notes file. Do **not** invent an old→new UUID mapping: the importer records it when PostgreSQL returns the new UUID. Preserve older IDs in out-of-schema notes when their historical role or ambiguity matters. The original Markdown remains intact. **Do not add synthetic schema fields such as `employer`, `originCompany`, `basis`, `legacyId`, `agentNotes` to the typed seed.** Do not infer that a corporate publication establishes a real production defect at the employer.

## Delivery / independent quality gate

Per assigned source file: [ ] fully read [ ] technical review [ ] detection and false-positive gates [ ] remediation/exceptions [ ] correct `SignalCategoryCode` and Areas [ ] supporting sources verified/limits recorded [ ] cross-catalog overlap checked [ ] typed TS seed **without DB-generated fields** [ ] **typed SignalSetSlug list, including empty and multiple memberships** [ ] extra annotations retained if warranted [ ] final reread.

After finishing, the child PR description must report **assigned / processed / emitted / no-edits-needed / substantively enriched / blocked / notes-created / signals with nonempty membership / no-matching-set / total set links / publications-verified / inaccessible / semantic overlaps identified**. Provide links to blocking comments, file paths and final commit SHAs. Report exactly which commands executed: TypeScript, Zod validation, tests, lint, inventory verification and set-reference checks; do not mark skipped gates passed. An independent reviewer repeats substantive checks before child acceptance.

**Integration acceptance:**

- [ ] Exactly **759** frozen source paths assigned once across 8 manifests; no source silently dropped or duplicated, all output paths traceable.
- [ ] Exactly one typed default-exported seed and one named typed `signalSetSlugs` export per retained source; unresolved semantic duplicates explicitly reviewed before any consolidation.
- [ ] All published seed modules **omit `id`, `index`, and `code`**. No fake UUID, manual public code, legacy ID namespace or DB-owned timestamp.
- [ ] Exactly one stored category from `SignalCategoryCode`, ≥1 valid Area per seed; `cross-cutting` exclusive. No category slugs in new seeds.
- [ ] Every set association refers to an **existing canonical SignalSetSlug** from PR #88 (not a UUID or placeholder), with publication/source evidence. `[]` is explicit when no justified source set exists. No worker edits the shared Signal Set seeds.
- [ ] Company/author/standards attribution reviewed against original publications; *Google-published* does not mean Google endorses or experienced the defect.
- [ ] Uncle Bob aggregate `unclebob-signals` is the **deduplicated union** of all qualifying Robert C. Martin book-set memberships after signal insertion; no agent manually duplicates umbrella membership.
- [ ] Source-path provenance handles 9 historically duplicated `CA-001`–`CA-009` values; database-generated UUIDs are unique, legacy strings never reused as DB keys. Historical references are mapped only on import.
- [ ] Publications faithful and link-validated to the extent available, with verification limitations listed; extra historical annotations preserved as notes.
- [ ] Each signal provides meaningful detection, confirming evidence, false-positive exclusions, proportionate remediation and legitimate exceptions; independent second editorial review passes.
- [ ] After #86/#88 merge and integration sync (and already-merged #87), SignalAuthoring_Schema validates seeds without generated id/index; the canonical registry independently validates typed set slugs. Broken schema contracts are fixed in owning PRs, never worked around by agents generating IDs.
- [ ] Loader/import work (separate task) resolves canonical set slugs to PostgreSQL-generated set UUIDs and inserted signal UUIDs, writes multiple deduplicated links per signal and the Uncle Bob aggregate, atomically allocates category-specific index, and preserves references; rehearsed with transactional/dry-run PostgreSQL tests.
- [ ] **No live database writes, production schema changes, set backfill, importer implementation or public code allocation by the eight authoring agents.** Do not merge this integration PR to `develop` until its editorial and structural acceptance criteria are met.

## Prerequisites and known provenance caveats

**Hard prerequisites for workers:** PR #86 (PostgreSQL-owned signal UUID/category/index) and PR #88 (Signal Set slug registry, PostgreSQL-owned set UUID, full table/inputs audit) must both be implemented and merged into develop first. PR #87 (Uncle Bob aggregate) is already merged. The integrator must synchronize this integration branch and revalidate the actual `Signal_Insert`, `SignalAuthoring_Schema`, SignalSetSlug registry, all relationship references, and changed frontend/backend contracts **before invoking `do PR 85 your agent N`**. Do not treat an unmerged Draft PR specification as implemented behavior.

The pinned source inventory contains **9 repeated legacy labels**: `CA-001` through `CA-009`, each on both `signals/clean-architecture` (Agent 5) and `signals/corporate-articles` (Agent 8). These do **not** cause DB ID collisions because UUIDs are minted upon insertion. Preserve source-path provenance; flag ambiguous cross-references to the integrator, do not manufacture disambiguating DB IDs.

**Deferred to a separately reviewed integration/import task:** importing all signal seeds, transactional UUID-driven Signal Set membership/backfill, existing review-check/statistic/reference migration, and database rollout. The source snapshot remains frozen; incoming documents after the snapshot require separately authorized assignments.
