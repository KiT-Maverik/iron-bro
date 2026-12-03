# Editorial signal-set data seeds

These are **data seeds**, not Drizzle schema migrations. Reviewed books, corporate publication groups, and standards-based sources each have one file in the flat `db-migrations/signal-sets/` directory. Each book also has one bibliographic TypeScript seed in `db-migrations/books/`. The export is an insert-compatible `SignalSet_Insert` object. Its `id` is a UUIDv4 **generated once and committed to source control**.

Current `signal_sets.id` is a PostgreSQL `text` primary key, so UUID strings are valid without a database schema change. `books.signal_set_id` also uses `text`. Do not change the database schema or decide the future format of **signal** IDs as part of these seeds.

### Stable Signal Set slug index

[`signal-sets/index.ts`](signal-sets/index.ts) is the canonical **slug → existing Signal Set UUID** registry. Every one of the 57 Signal Set seed files already commits its own stable UUIDv4; no temporary numeric IDs or import-time UUID replacement are needed for **sets**. The registry imports each seed's existing `id` rather than copying UUID literals. New sets must be added to the registry.

During signal content review, agents provide source-supported **slugs**, typed by `SignalSetSlug` from this registry (e.g. `'clean-code-1e'`, `'company-google'`). They do **not** supply UUIDs for published signals: PostgreSQL generates those on insert. Future importer sequence: validate slugs against `signalSetIndex`, insert signal, read returned signal UUID, resolve each selected set slug to its committed set ID via the index, and link the UUID to the set(s). This is editorial membership metadata, **not** a field of the `Signal_Insert` record. When a signal has no supporting set, use an explicit empty slug list. The Uncle Bob aggregate is calculated from its supported constituent book memberships after import; avoid duplicating that aggregate in every source record.

Example for a reviewed signal module:

```ts
import type { SignalSetSlug } from '../signal-sets/index.js'; // adjust path for file depth
export const signalSetSlugs = ['clean-code-1e', 'company-google'] as const satisfies readonly SignalSetSlug[];
```

Each `signalIds: []` is intentionally empty. Membership must be curated **later**, from reviewed signal documents *and* `supportingPublications`, including signals created for another source or located in another directory. Never infer a set's membership solely from the signal's directory, source-derived ID prefix, or coincidental keyword matches. A signal may belong to multiple book sets.

Book records are `Book_Insert`-compatible default exports. Each imports `signalSetId` from the matching signal-set module rather than duplicating UUID literals. Database-generated `books.id` is intentionally omitted; `slug` is the unique stable key for future upserts. **Import order: signals → signal sets → books.** Validate book data with `BookAuthoring_Schema` and verify its referenced set before insert. Book membership is stored only in `signal_sets.signalIds`; bibliographic citations remain in `signals.supportingPublications`.

Source provenance: the *Effective TypeScript* review used its author-maintained companion repository, not complete book text; the *Designing Data-Intensive Applications* review used a July 2016 early release rather than the final March 2017 edition. *Clean Code* first and second editions are distinct records (second released in 2025, copyright 2026). Unsupported optional fields, including cover images, are deliberately omitted.

The import script is **not implemented in this change**. When added, it should load the default exports, validate their shape and unique UUIDs, verify every populated signal ID exists in `signals`, and upsert the sets transactionally. No records are inserted by adding these files.

**Current inventory: 57 sets — 21 books, 29 companies, 6 standards-based sets (5 focused OWASP publications + WCAG 2.2), and 1 cross-book author aggregate.**

## Author aggregate: Uncle Bob Signals

- [`unclebob-signals.ts`](signal-sets/unclebob-signals.ts) — an **aggregate signal set**, not a new bibliographic book record. It collects the distinct signals supported by **any book authored by Robert C. Martin (Uncle Bob)** in the curated book catalog. The currently represented source sets are [Clean Code (1st edition)](signal-sets/clean-code-1e.ts), [Clean Code (2nd edition)](signal-sets/clean-code-2e.ts), [Clean Architecture](signal-sets/clean-architecture.ts), and [The Clean Coder](signal-sets/the-clean-coder.ts). Extend this source list when additional Robert C. Martin book sets are curated.
- **Membership rule:** after reviewed signal seeds have been inserted and their UUIDs returned, this aggregate receives the **deduplicated union** of the four underlying book-set memberships (plus any future qualifying Robert C. Martin book sets). A signal supported by two editions appears **once** in the aggregate. It may simultaneously belong to other author, company, or standard sets.
- Membership is determined from actual reviewed `supportingPublications` and author/source attribution, not by directory name, generic similarity to Clean Code ideas, an individual's employment, or a guessed legacy signal ID. This set does **not** imply any endorsement by Robert C. Martin.
- The typed seed intentionally starts with `signalIds: []`. Current PostgreSQL `signal_sets` does **not** support nested sets, and signal UUIDs are unavailable until signal insertion. The future importer must materialize the union into `signal_sets.signal_ids`; do **not** store set-to-set references or pre-issue signal UUIDs in this file.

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
