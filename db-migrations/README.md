## Normalized publication sources

Trusted published signal authoring uses `supportingPublications: string[] | null` with canonical publication slugs.
Full publication metadata is validated with `PublicationSeed_Schema` and the trusted `publications/index.ts`
registry (or the optional third argument to `importReviewedCatalog`). The importer creates/reuses UUIDs within
the same transaction, rejects conflicting source slugs, rejects unknown references, and reconciles source links.
External proposals instead supply typed metadata; the service generates identities and links a proposal via
`signal_proposal_publications`. Curated `books` remain separate from publication source citations.
No DB exists yet and this importer does not create historical migrations.

# Editorial catalog seeds

The canonical [57-set registry](signal-sets/index.ts) provides stable `SignalSetSlug` values (21 book sets, 29 corporate sets, 6 standards sets and the Uncle Bob aggregate). Every Signal Set has a unique editorial slug and a **PostgreSQL-generated UUID**. There are no hardcoded UUIDs or membership arrays in authored seed modules.

- `signal-sets/<slug>.ts`: typed `SignalSetSeed` with `slug`, `name` and optional description only; no `id`.
- `books/<slug>.ts`: typed `BookSeed` with its own unique `slug`, metadata and a typed `signalSetSlug`; no `id` or `signalSetId`.
- `importCatalog.ts`: internal transactional loader resolves or creates all sets by slug, reads `RETURNING id`, inserts/updates linked books, and materializes reviewed `SignalSetSlug[]` memberships through a relational join table. It is not an API endpoint or an automatic deployment task.
- **Identity safety:** each import batch must have unique published signal slugs. `importReviewedCatalog` rejects a duplicated slug **before starting the database transaction**, with the two `sourcePath` document identifiers (or item positions/names when omitted). Importing the same slug in a later separate call remains idempotent. Duplicate authored files must never silently overwrite content or Signal Set memberships.
- Published signal authoring uses a unique `slug`, category code, explicit provenance, zero or many evidence-backed set slugs and **no `id`, `index` or stored `code`**.
- For the Uncle Bob aggregate, refresh the deduplicated union of matching Robert C. Martin book-set members after inserting reviewed signals. This is not a new book.

The database is currently empty. Only a fresh Drizzle schema/bootstrap is supported; legacy migration scripts and backwards compatibility are unnecessary. No import runs merely because these modules exist. For field ownership and security boundaries see [the DB audit](../docs/audits/db-owned-fields-and-slugs.md).

Source provenance: the _Effective TypeScript_ review used its author-maintained companion repository, not complete book text; the _Designing Data-Intensive Applications_ review used a July 2016 early release rather than the final March 2017 edition. _Clean Code_ first and second editions are distinct records (second released in 2025, copyright 2026). Unsupported optional fields, including cover images, are deliberately omitted.

The catalog import library exists in [importCatalog.ts](importCatalog.ts); run it only through an explicitly authorized deployment process using a trusted DB connection. It does not write data automatically.

**Current inventory: 57 sets — 21 books, 29 companies, 6 standards-based sets (5 focused OWASP publications + WCAG 2.2), and 1 cross-book author aggregate.**

## Author aggregate: Uncle Bob Signals

- [`unclebob-signals.ts`](signal-sets/unclebob-signals.ts) — an **aggregate signal set**, not a new bibliographic book record. It collects the distinct signals supported by **any book authored by Robert C. Martin (Uncle Bob)** in the curated book catalog. The currently represented source sets are [Clean Code (1st edition)](signal-sets/clean-code-1e.ts), [Clean Code (2nd edition)](signal-sets/clean-code-2e.ts), [Clean Architecture](signal-sets/clean-architecture.ts), and [The Clean Coder](signal-sets/the-clean-coder.ts). Extend this source list when additional Robert C. Martin book sets are curated.
- **Membership rule:** after reviewed signal seeds have been inserted and their UUIDs returned, this aggregate receives the **deduplicated union** of the four underlying book-set memberships (plus any future qualifying Robert C. Martin book sets). A signal supported by two editions appears **once** in the aggregate. It may simultaneously belong to other author, company, or standard sets.
- Membership is determined from actual reviewed `supportingPublications` and author/source attribution, not by directory name, generic similarity to Clean Code ideas, an individual's employment, or a guessed legacy signal ID. This set does **not** imply any endorsement by Robert C. Martin.
- Each constituent book set is linked through `signal_set_members` after the signal UUID has been allocated. The aggregate is materialized from the distinct union of the relevant book memberships, not a seed array or set-to-set reference.

## Book source mapping (21 books and 21 book records)

For each book listed below, the matching typed bibliographic record is at `books/<set-slug>.ts` and imports the corresponding `signal-sets/<set-slug>.ts` module.

- [`a-philosophy-of-software-design.ts`](signal-sets/a-philosophy-of-software-design.ts) — A Philosophy of Software Design (2018) — [Analysis](../docs/book-analysis/a-philosophy-of-software-design-2018.md)
- [`antipatterns-1998.ts`](signal-sets/antipatterns-1998.ts) — AntiPatterns: Refactoring Software, Architectures, and Projects in Crisis (1998) — [Analysis](../docs/books/antipatterns-1998/ANALYSIS.md)
- [`clean-architecture.ts`](signal-sets/clean-architecture.ts) — Clean Architecture — Robert C. Martin — [Analysis](../signals/clean-architecture/README.md)
- [`clean-code-1e.ts`](signal-sets/clean-code-1e.ts) — Clean Code (1st edition, 2008) — [Analysis](../signals/clean-code/README.md)
- [`clean-code-2e.ts`](signal-sets/clean-code-2e.ts) — Clean Code (2nd edition) — [Analysis](../docs/clean-code-second-edition-audit.md)
- [`code-complete-2e.ts`](signal-sets/code-complete-2e.ts) — Code Complete (2nd edition, 2004) — [Analysis](../docs/book-analysis/code-complete-2e-2004.md)
- [`dependency-injection-principles-practices-patterns.ts`](signal-sets/dependency-injection-principles-practices-patterns.ts) — Dependency Injection: Principles, Practices, and Patterns (2019) — [Analysis](../docs/books/dependency-injection-principles-practices-patterns/ANALYSIS.md)
- [`designing-data-intensive-applications.ts`](signal-sets/designing-data-intensive-applications.ts) — Designing Data-Intensive Applications (2016 early release) — [Analysis](../docs/books/designing-data-intensive-applications/ANALYSIS.md)
- [`effective-typescript-2e.ts`](signal-sets/effective-typescript-2e.ts) — Effective TypeScript (2nd edition, 2024) — [Analysis](../docs/books/effective-typescript-2024/ANALYSIS.md)
- [`microservices-antipatterns-pitfalls.ts`](signal-sets/microservices-antipatterns-pitfalls.ts) — Microservices AntiPatterns and Pitfalls (2016) — [Analysis](../docs/book-analysis/microservices-antipatterns-pitfalls-2016.md)
- [`refactoring-databases.ts`](signal-sets/refactoring-databases.ts) — Refactoring Databases: Evolutionary Database Design (2006) — [Analysis](../docs/books/refactoring-databases-2006/ANALYSIS.md)
- [`release-it-1e.ts`](signal-sets/release-it-1e.ts) — Release It! (1st edition, 2007) — [Analysis](../docs/book-analysis/release-it-2007.md)
- [`secure-by-design.ts`](signal-sets/secure-by-design.ts) — Secure by Design (2019) — [Analysis](../docs/books/secure-by-design/ANALYSIS.md)
- [`software-architecture-patterns.ts`](signal-sets/software-architecture-patterns.ts) — Software Architecture Patterns (2015) — [Analysis](../docs/books/software-architecture-patterns/ANALYSIS.md)
- [`software-engineering-at-google.ts`](signal-sets/software-engineering-at-google.ts) — Software Engineering at Google (2020) — [Analysis](../docs/book-analysis/software-engineering-at-google-2020.md)
- [`sql-antipatterns.ts`](signal-sets/sql-antipatterns.ts) — SQL Antipatterns (2010) — [Analysis](../signals/sql-antipatterns/README.md)
- [`the-clean-coder.ts`](signal-sets/the-clean-coder.ts) — The Clean Coder (2011) — [Analysis](../docs/clean-coder-audit.md)
- [`unit-testing-principles-practices-patterns.ts`](signal-sets/unit-testing-principles-practices-patterns.ts) — Unit Testing: Principles, Practices, and Patterns (2020) — [Analysis](../docs/books/unit-testing-principles-practices-patterns/ANALYSIS.md)
- [`working-effectively-with-legacy-code.ts`](signal-sets/working-effectively-with-legacy-code.ts) — Working Effectively with Legacy Code — [Analysis](../signals/legacy-code/README.md)
- [`xunit-test-patterns.ts`](signal-sets/xunit-test-patterns.ts) — xUnit Test Patterns (2007) — [Analysis](../docs/books/xunit-test-patterns/ANALYSIS.md)
- [`your-code-as-a-crime-scene.ts`](signal-sets/your-code-as-a-crime-scene.ts) — Your Code as a Crime Scene (2015) — [Analysis](../docs/books/your-code-as-a-crime-scene-2015/ANALYSIS.md)

## Company-publication source mapping (29 groups)

See [Corporate publication signal sets](COMPANY-SOURCES.md) for the 29 companies, primary publication links, relevant prior PRs, attribution caveats, and candidate signals for later manual verification. Corporate and book seeds share the same flat directory and the same `SignalSet_Insert` contract.

## Standards-publication source mapping (6 groups)

- [`source-wcag.ts`](signal-sets/source-wcag.ts) — **WCAG (Web Content Accessibility Guidelines)** — W3C Web Accessibility Initiative's accessibility recommendations. The initial set is intentionally empty, and membership will be curated from cited WCAG accessibility criteria when those signals are reviewed. [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) and [W3C WCAG overview](https://www.w3.org/WAI/standards-guidelines/wcag/) are reference starting points; naming this set does not assert complete WCAG compliance or that the catalog currently covers every success criterion.
- [`source-owasp-api-security-top-10-2023.ts`](signal-sets/source-owasp-api-security-top-10-2023.ts) — **OWASP API Security Top 10 (2023)** ([official publication](https://api-security.owasp.org/editions/2023/en/0x11-t10/); [API security research](../docs/research/database-backend-api-publications.md)). Candidate signals to verify against actual `supportingPublications`: `SE-014`, `SE-019`, `SE-020`, `SE-021`.
- [`source-owasp-aisvs-1-0.ts`](signal-sets/source-owasp-aisvs-1-0.ts) — **OWASP AISVS 1.0** ([official publication](https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs); [AI security audit](../signals/ai-engineering/OWASP-FOUR-SOURCE-AUDIT.md)). Candidate signals to verify against actual `supportingPublications`: `AI-011`, `AI-014`, `AI-027`, `AI-029`.
- [`source-owasp-agentic-top-10-2026.ts`](signal-sets/source-owasp-agentic-top-10-2026.ts) — **OWASP Top 10 for Agentic Applications (2026)** ([official publication](https://genai.owasp.org/top-10-for-agentic-applications-2026/); [AI security audit](../signals/ai-engineering/OWASP-FOUR-SOURCE-AUDIT.md)). Candidate signals to verify against actual `supportingPublications`: `AI-004`, `AI-005`, `SE-005`, `AI-028`.
- [`source-owasp-mcp-security-cheat-sheet.ts`](signal-sets/source-owasp-mcp-security-cheat-sheet.ts) — **OWASP MCP Security Cheat Sheet** ([official publication](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html); [AI security audit](../signals/ai-engineering/OWASP-FOUR-SOURCE-AUDIT.md)). Candidate signals to verify against actual `supportingPublications`: `MC-004`, `AI-027`, `AI-028`.
- [`source-owasp-rag-security-cheat-sheet.ts`](signal-sets/source-owasp-rag-security-cheat-sheet.ts) — **OWASP RAG Security Cheat Sheet** ([official publication](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html); [AI security audit](../signals/ai-engineering/OWASP-FOUR-SOURCE-AUDIT.md)). Candidate signals to verify against actual `supportingPublications`: `AI-020`, `AI-021`, `AI-022`, `AI-029`.

The former aggregate `source-owasp.ts` was intentionally replaced with five **purpose-specific** OWASP sets; API security requests must not implicitly include MCP or RAG checks. Each set will include only signals actually supported by **that particular cited OWASP publication**, not everything from OWASP. A mapped risk heading is not by itself a new signal. Cross-published signals may belong to multiple focused sets. OWASP references never imply a defect at OWASP or an obligation to implement every control everywhere.

WCAG 2.2 stays one standard set: its four principles (Perceivable, Operable, Understandable, Robust) and thirteen guidelines are coordinated parts of one accessibility standard, rather than unrelated publications. When curated, source-based signals should be checked against versioned WCAG 2.2 success criteria. Scope of a signal set does not constitute WCAG conformance assessment.

## Explicit catalog import and creator ID export

After initializing a local database with `npm run db:start`, explicitly export the matching
`DATABASE_URL` and run `npm run db:seed` from the repository root. The command checks
the strict migration inventory and database readiness before importing. It never creates,
resets or migrates the database.

The importer collects persisted signal UUIDs inside its existing transaction. After commit,
the CLI atomically writes `db-migrations/output/mikurlov-signal-ids.json` as a flat
`slug -> UUID` object containing the 88 frozen PR #91 creator-attributed signals plus native seeds explicitly attributed to mikurlov (currently 102 total).
The report is instance-specific, gitignored, and regenerated on successful reimport.
A failed import does not produce a new report; an existing report may therefore be stale.
A filesystem error after database commit fails the command; re-run to regenerate the report.
No reporter account/profile is created or associated by this command.

Native post-migration TypeScript signals live in `new-signals/` and are registered in its index. The historical 759-source inventory remains frozen. Register new supporting publications in `publications/new-publications.ts`; the same explicit seed command imports both inventories and exports creator UUIDs.

New human-reported frontend seeds cover supported-viewport responsive failures and the systemic absence of reusable design tokens. The design-token signal applies when no adequate shared contract exists; FE-009 applies to literals that bypass an already established token or localization contract. Both are explicitly attributed to mikurlov and included in creator UUID export.

The text-scaling accessibility signal independently checks user-preferred font size and text enlargement without banning CSS pixels. Responsive layout checks supported viewport reflow; prefer the most specific demonstrated failure and avoid duplicate reports.

The Unbounded Text Overflow Breaks Layout signal covers content-driven breakage from unexpectedly long or unbreakable strings. It is distinct from viewport-only responsive failure and text-only scaling. Prefer a single signal for the demonstrated root cause; preserve access to important full text when truncating.

The post-migration frontend UX and reliability batch adds 13 independent typed seeds: six human-reported by mikurlov (incomplete async states, duplicate submission, form data loss after failed submit, unsaved draft loss, uncontrolled search request frequency, and insufficient target size), plus seven AI-proposed signals (navigation history, main-thread blocking, focus restoration, status announcements, reduced motion, optimistic failure recovery, and third-party script performance). All seeds are discovered explicitly through `new-signals/index.ts`, with `contributor: null` for the seven AI-proposed entries. Expected total before the paginated API seed: 778 published signals, of which 100 are mikurlov-attributed. Import-time IDs remain PostgreSQL-generated; profile association is separate.

A human-reported engineering-efficiency signal about pre-merge formatter auto-remediation is registered as `ci-formatting-autofix-deferred-until-after-merge`. It examines a real CI automation gap and post-merge formatting churn rather than banning read-only format checks or requiring unsafe writable tokens for fork PRs. Correct integration yields one more PostgreSQL-generated UUID in the mikurlov export. This catalog signal is diagnostic metadata: it does not silently grant CI write permissions or modify the project's formatter workflow.

## Human-reported API pagination enforcement seed

The post-migration catalog now also registers `new-signals/api/client-controlled-pagination-size-without-server-cap.ts` as an importable, human-reported Performance signal for API and backend review. It detects paginated APIs whose trusted server boundary accepts unsupported or excessive client-specified page sizes even when the UI advertises safe choices. This is intentionally narrower than the frozen API-001 signal about an unbounded collection response; do not issue duplicate findings for one root cause. The source seed is loaded through `new-signals/index.ts` during an explicit `npm run db:seed`, not automatically on deploy. Its UUID and public category code are assigned by PostgreSQL.

Expected total after registration: **779 published signals**, **101 attributed to mikurlov**. No fresh database schema migration is necessary.

## Human-reported frontend spatial scale consistency seed

The native `new-signals/frontend/inconsistent-spacing-and-sizing-scale.ts` seed identifies repeated spacing/sizing decisions that do not follow the product's established or designer-approved spatial scale (for example a 4pt or 8pt rhythm). The signal is distinct from the existing `frontend-repeated-untokenized-design-values`: having tokens does not guarantee that components consistently select the correct scale steps. An investigator must validate the **actual** design specification and allow justified optical, accessible, typographic and responsive exceptions; no universal fixed pixel grid is imposed. Registered with `new-signals/index.ts` for explicit import, attributed to mikurlov.

Expected total after both new API and spacing seeds: **780 published signals**, **102 attributed to mikurlov**. Existing databases are not changed until an authorized explicit `npm run db:seed` reimport.
