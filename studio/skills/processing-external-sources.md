---
name: processing-external-sources
description: Inspect external articles, books, standards, and GitHub repositories for Iron Bro; create schema-typed publication seeds, retain exact provenance and source version, register repo HEAD snapshots, and hand off candidate signals without importing them.
---

# Processing External Sources

This skill governs **source intake and traceability**, not the quality of a signal or a database migration by itself. After merged PR #179, the canonical candidate field is **`recommendations:` (plural)**, never the historical `remediation:`. Verify the current `PublishedSignalSeed` contract; the temporary trusted historical importer is the only source-seed exception.

- For what a signal must contain: `./signal-requirements.md`.
- For writing, editing, merging/deduplicating, deleting and publishing signals: `./working-with-signals.md`.
- For a source-agent submission: `./writing-signal.md`.
- For parallel integration: [`new skills/INTEGRATION-PROTOCOL.md` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/INTEGRATION-PROTOCOL.md).

A source can support zero, one, or many signal candidates. Never equate a source's popularity, licensing, or publication with proof that the derived problem is confirmed or valuable.

## 1. Identify and inspect the source

1. Resolve the canonical owner, document, edition, and URL; do not infer bibliographic facts from repository names or package metadata.
2. Actually read the relevant document/sections/skill files and referenced material. Record what was inaccessible, out of scope, or not fully inspected.
3. Determine applicable copyright/licensing terms, including per-file terms and attribution requirements. Create **independent descriptions of engineering ideas**, not copied, translated, or closely paraphrased original expressive text. Default to no verbatim quotations; use a quotation only with a case-specific legal/licence justification.
4. Record the source-to-candidate evidence mapping and citation locations outside signal prose. Don't misrepresent an author's statements as independent empirical validation.

### Supplement insufficient consequences with targeted external research

When the original source identifies a defensible engineering problem but does **not** explain its plausible consequences well enough for a self-contained signal, the author **may research additional external materials** before finalizing `consequences`. Do not weaken the content merely because the upstream article or skill is terse. Search deliberately for the missing causal mechanism, failure scenarios, boundaries of applicability, credible examples, or evidence of impact.

1. Start with the original source's actual claims. Formulate **what is still unknown** about the consequences of leaving the problem unresolved. Use targeted searches, authoritative technical documentation, standards, reliable primary research and high-quality engineering explanations where available. Broader browsing is permitted, not mandatory.
2. **Verify** that a supplemental source addresses the **same underlying engineering mechanism** rather than a superficially related issue. Cross-check important or contested claims. Do not transfer a source's numbers, incident outcomes or certainty to unrelated projects. When support is weak, state the risk as conditional or leave an unsupported consequence out.
3. Enrich `consequences` with original, self-contained text explaining **what could go wrong if the issue remains unresolved, why, and in what context**. Use examples as clarification, not copied original prose. Avoid speculative chains, invented measurements, exaggerated severity, minimum paragraph lengths and padding.
4. **Keep research notes separate from the signal's curated bibliography.** Record a brief list of consulted URLs and what they clarified in source-scoped provenance/research notes if useful for auditability. This is **not** an instruction to create one `PublicationSeed` or `supportingPublications` entry per opened page.
5. Include in `supportingPublications` only **material sources**: the original source(s) genuinely underlying the signal and any additional article/book/standard that directly and meaningfully supports a distinct, important claim retained in the published signal. Reuse a canonical publication slug where one exists. A supplementary source relied on for a non-obvious factual or empirical claim should be traceable through a supporting publication (or remain in explicit unresolved review notes until verified); do not omit important evidence merely to reduce the count. Sources consulted only to orient the writer, confirm commonplace background, or repeat already supported claims need **not** be promoted into `supportingPublications`.
6. **No citation quotas:** reading twenty relevant articles does not mean citing twenty publications. A few strong, nonredundant sources may suffice; sometimes a single original publication is enough. Conversely, retain multiple citations when each adds essential independent support. Count sources by their evidentiary contribution, not by pages visited.

Additional research **does not change who authored the original source**, the original repository's reviewed SHA, or its verified corporate/Legends attribution. Do not automatically assign company-set membership based on supplemental background reading.

## 2. Create a typed publication record for an article or online skill

Inspect the **current schema** rather than assuming all fields exist:

- `shared/db/src/schemas/publication.schema.ts`: `PublicationSeed` / `PublicationSeed_Schema`.
- `shared/db/src/tables/publication.table.ts`: persisted columns and unique source identity.
- `db-migrations/publications/index.ts`: already registered publications and source of truth.
- `db-migrations/importCatalog.ts`: trusted ingestion behavior.

Today `PublicationSeed` supports `slug`, `type: 'article' | 'book'`, `title`, optional `url`, `year`, `publisher`, `authors`. Fill **every supported attribute that can be verified**; do not supply false defaults or add unsupported keys to the seed. `slug` is a durable canonical kebab-case source identity. Prefer exact document title and verified author(s), publisher and publication year. Preserve the canonical HTTP(S) URL (and the exact commit-pinned GitHub file URL when applicable).

**Example of form only, not fictional bibliography to commit:**

```ts
import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

export const sourcePublications = [
  {
    slug: 'verified-article-slug',
    type: 'article',
    title: 'Exact title from the article',
    url: 'https://example.org/articles/exact-canonical-url',
    // year: 2026,                // only when verified as publication year
    // publisher: 'Verified name',
    // authors: ['Verified author'],
  },
] as const satisfies readonly PublicationSeed[];
```

Adjust relative paths to the actual file. Validate with `PublicationSeed_Schema`; typechecking alone is not a full runtime validation. A `supportingPublications` field on a published signal holds **publication slugs**, not inline article metadata. If the article already exists as a canonical publication, **reuse that slug** rather than create another seed with the same `(type, URL)`. Draft records belong in a source-scoped `publications.ts` until editorial integration.

A live article may change without notice: keep the accessed/reviewed date, source section/heading and, when defensibly obtainable, exact version or content digest **in separate source-review metadata**, not unsupported `PublicationSeed` fields. Do not mislabel access date as publication year.

**Publication selection rule:** source processing may consult far more material than the final bibliography contains. Create typed publication seeds for sources actually selected as direct support for a candidate, not automatically for every background search result. Keep optional research logs outside the published signal. Do not drop a source that is necessary to substantiate a distinctive factual claim.

## 3. Books, chapters and standards

- Use `type: 'book'` with verified publication metadata for citation. Title, actual authors, publisher, edition/year and reliable URL/ISBN when available belong in the formats currently supported; do not invent a direct ISBN field in `PublicationSeed`.
- When reviewing a particular chapter/section, record the **exact chapter or section name/number, edition and pages if verified** in the *staging provenance/coverage* file. `PublicationSeed` currently has no chapter field.
- The separate curated `BookSeed` (`db-migrations/types.ts`) is a **different object for a curated book/set**, not a replacement for `PublicationSeed`. Do not create a `BookSeed` or register a new Signal Set unless the task explicitly calls for one; inspect its actual type and keys before using it.
- Standards, technical specifications and online manuals generally use `article` in the current two-type publication schema unless the repo/schema is intentionally extended.

## 4. GitHub repositories: record both analyzed snapshot and default-branch HEAD

A repository is a **source container**, not by itself a published 'book'. Relevant original files (e.g. `SKILL.md`) each become **version-pinned publication entries** when cited. For every GitHub repository:

1. Verify `owner/repository` and the actual `default_branch` via GitHub metadata; don't guess `main` or `master`.
2. **At start**, read and record the default branch's **40-character HEAD SHA** and UTC timestamp as `observedHeadAtStart`; pin the exact commit used for analysis separately as `analysisSnapshotSha`. Analyze the *pinned commit*, not the moving branch.
3. Inventory relevant source documents, including nested skills and their relevant references; record inspected/omitted/inaccessible file paths and licensing.
4. For every cited skill, use a direct `https://github.com/OWNER/REPO/blob/<analysisSnapshotSha>/path/to/SKILL.md` publication URL, with stable publication slug and correct title, plus `provenance.sourcePaths` for supporting files.
5. **At completion**, query the default branch HEAD **again**, record `observedHeadAtCompletion` and a UTC timestamp. This supports future "what changed after our review?" comparisons. If completion HEAD differs from `analysisSnapshotSha`, **do not claim the newer HEAD was inspected**. Either analyze the delta explicitly and record the newly covered snapshot, or mark the unreviewed delta as pending.
6. Save all of this in the source-local `SOURCE-REVIEW.json` (or equivalent), along with review status, covered counts, source URLs, candidate counts and exclusions. Values must reflect actual work, not a prefilled queue.

**Recommended staging shape; not a database schema:**

```json
{
  "repository": "owner/repository",
  "defaultBranch": "main",
  "observedHeadAtStart": "verified-40-hex-sha",
  "headCheckedAtStart": "2026-12-06T10:00:00Z",
  "analysisSnapshotSha": "exact-commit-actually-analyzed",
  "observedHeadAtCompletion": "verified-40-hex-sha",
  "headCheckedAtCompletion": "2026-12-06T11:00:00Z",
  "status": "candidates-extracted-not-editorially-approved"
}
```

On a subsequent revisit compare **latest HEAD vs the last genuinely analyzed snapshot**, not the last time someone merely checked HEAD. Preserve old snapshot history; don't overwrite evidence of what was actually reviewed. Registry storage:
- Queue: [`new skills/REVIEW-QUEUE.json` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/REVIEW-QUEUE.json) — assignments and observed pre-review HEADs, **not proof of completed review**.
- Per-source record: `new skills/<source-key>/SOURCE-REVIEW.json` — authoritatively records that agent's inspected snapshot and completion HEAD.
- Long-term source registry: `new skills/repository-reviews.json` from [registry PR #161](https://github.com/KiT-Maverik/iron-bro/pull/161) once integrated. **Only the integration reviewer updates this shared file serially**; source agents do not change it from parallel branches. If registry PR #161 has not merged, hand off the record rather than duplicating files.

## 5. Corporate and influential-author attribution: source associations and Signal Sets

Whenever an external source can be **verifiably associated with an organization or a recognized expert**, preserve that relationship **while extracting candidates**, not just when publishing. Association means provenance of the cited engineering idea, **not** a claim that the company has the defect or endorses Iron Bro.

### 5.1 Verify the source's relationship

- **Official company source:** company-owned repository, corporate engineering blog, official skill/manual or company-issued publication. Record identity, ownership evidence URL, and relationship kind `official-company-source`.
- **Employee-authored source:** independently authored article/repository/skill by an identifiable person **verified to have worked at the organization at the time of authorship/publication**. Record author, organization, original publication and evidence for the employment/time relationship under `employee-authored`. Associate such material with the organization's set without falsely presenting individual views as corporate policy or endorsement.
- **Community or mirror:** identify the actual original author/owner of a contributed skill, not merely the corporate repository that collected it. A third-party contribution in an official host is not automatically corporate guidance.
- **Unknown affiliation:** do not infer a company from a username, popularity, ambiguous profile, modern employer for old writing, or vague association. Record an unresolved affiliation, but **do not manufacture confirmed organization relationships**.
- Multiple verified company connections can be recorded when supported, with distinct evidence and context. An author's employer is never automatically their Iron Bro `reporter`.

Keep relationship kind, proof URLs and notes in *source-scoped editorial metadata*, such as `SOURCE-ATTRIBUTION.json`, `SOURCE-REVIEW.json` or `REVIEW.md`; do not invent new fields in `PublicationSeed` or embed transient attribution assertions into standalone signal prose.

### 5.2 Add the source's signals to the correct organization test set

For **each candidate genuinely derived from a verified company/employee-associated source**, prepare **both**:

1. `supportingPublications` pointing to the exact cited publication (`PublicationSeed` slug with pinned URL for GitHub skills);
2. A **draft membership relation** from the candidate's slug to the associated company's canonical Signal Set slug. These are separate links. A signal may legitimately belong to multiple sets.

Look up `db-migrations/signal-sets/index.ts` and `db-migrations/setTypeAssignments.ts` **before proposing a set**. Existing slugs include `company-anthropic`, `company-openai`, `company-google`, `company-microsoft`, `company-github`, `company-cloudflare`, `company-prisma`, `company-stripe`, `company-vercel`. Use the real set type (`ai-providers`, `big-tech`, `faang`, etc.), **not** a nonexistent `company` enum type. Consult `shared/db/src/constants/signalSet.constraints.ts` for allowed types, and `shared/db/src/tables/signalSetMember.table.ts` for the relationship model.

- **Set already exists:** reuse the canonical slug. Record `candidateSlug -> proposedSetSlugs[]` in a source-local typed membership manifest, optionally in candidate `ReviewedSignalSeed` staging `setSlugs` when validated; *do not edit global set registries*.
- **Set does not exist:** stage a **new unregistered test-set proposal**, including stable proposed slug, organization/name, description, valid existing set type, attribution evidence and exact candidate membership. The integration reviewer decides whether to register `SignalSetSeed`, set slug and type centrally. No guessed DB UUID or actual set creation on parallel source branches.
- **After deduplication:** when candidate duplicates or enriches an existing canonical signal, attach its supporting publication **and its justified company-set membership to the canonical signal**; do not create a duplicate signal for the attribution.

### 5.3 Industry expert / Legends group

If an author is **independently recognized as an influential engineering expert**, **propose** a separate Signal Set of type `legend` (existing Legends group convention). Do **not** automatically register or publish it.

Document a verifiable basis for influence relevant to the engineering subject (widely influential technical publications, substantial open-source leadership, documented industry recognition, etc.). A company role, high star count or personal popularity **alone is insufficient**. Save proposed identity/slug/name/description, evidence and source-derived candidate slugs. A verified influential employee can have candidates proposed for **both** the company's set and their Legends set; neither cancels the other.

### 5.4 Required source-local manifest and integration boundary

When company or expert associations are present, supply a reviewable `signal-set-memberships.ts` and/or `SOURCE-ATTRIBUTION.json` describing verified source identity and relationship, attribution evidence URL, each candidate slug and cited publication slugs, proposed canonical organization set slugs, proposed new organization/Legends sets with type and justification, and any unresolved questions. Proposed relationships are not imported until editorial acceptance.

Candidate source agents **do not mutate** `db-migrations/signal-sets/index.ts`, `setTypeAssignments.ts`, `signal_set_members`, existing catalog signals, or the DB. The integration reviewer applies reviewed memberships to *canonical accepted signals*, creating any new sets only with appropriate centrally registered typed seeds.

**Post-review catalog handoff:** PR #159 introduced `tools/db-curator`, a local catalog MCP. Source publications and authoring seeds remain typed TypeScript files; the integration reviewer prepares strict, source-local, versioned `curator-handoff/pending/` JSON operations only **after** deduplication and source acceptance. Supporting publication slugs become separate `signal_publications` relations, not a `supportingPublications` attribute in the signal JSON. Details and safe preview/apply separation: [`new skills/DB-CURATOR-HANDOFF.md` in the temporary source integration PR #160](https://github.com/KiT-Maverik/iron-bro/blob/feat/matt-pocock-skill-candidates/new%20skills/DB-CURATOR-HANDOFF.md). Do not assume these staged files are imported or are automatically visible in the ignored local MCP queue.

## 6. Delivery and migration boundary

For each assigned source produce:
- `publications.ts` with typed `PublicationSeed` records and full **verified** metadata, with uniqueness reconciled by publication slug and canonical URL.
- Independently written candidate signals satisfying the *current* `PublishedSignalSeed` contract, **only when the source describes an actual investigable engineering problem**. They are hypotheses, not commands to fix.
- Source coverage/evidence mapping, licensing notes, verified chapter/section where relevant, and the provenance/HEAD review record.
- Verified company/employee provenance and draft company/Legends Signal Set membership manifests (or an explicit justified absence of attribution) as described in section 5.
- Actual schema/typecheck results, including any blockers. Do not claim validation succeeded without executing it.

**Do not write to PostgreSQL, register source candidates in the live importer, modify global publication registries or auto-import signals merely because typed files exist.** Integration reviewer performs semantic dedup and source/publication reconciliation before an explicitly authorized import. If a candidate duplicates an existing signal, attach the new publication to the existing canonical signal during integration; don't publish a second copy.

## 7. Copyright and truthful reporting

The right to describe a general engineering problem does **not** automatically grant the right to reproduce protected wording, code samples, figures, diagrams or a copyrighted selection/arrangement of text. Source URLs and attribution are necessary provenance, **not blanket permission to copy**. Determine rights case by case, avoid verbatim text by default, and keep excerpts as brief and justified as law/licence permits. Don't claim authors endorsed Iron Bro or that only one specific implementation is correct.
