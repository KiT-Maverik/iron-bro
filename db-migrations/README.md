# Editorial signal-set data seeds

These are **data seeds**, not Drizzle schema migrations. Reviewed books, corporate publication groups, and standards-based sources each have one file in the flat `db-migrations/signal-sets/` directory. The export is an insert-compatible `SignalSet_Insert` object. Its `id` is a UUIDv4 **generated once and committed to source control**.

Current `signal_sets.id` is a PostgreSQL `text` primary key, so UUID strings are valid without a database schema change. `books.signal_set_id` also uses `text`. Do not change the database schema or decide the future format of **signal** IDs as part of these seeds.

Each `signalIds: []` is intentionally empty. Membership must be curated **later**, from reviewed signal documents *and* `supportingPublications`, including signals created for another source or located in another directory. Never infer a set's membership solely from the signal's directory, source-derived ID prefix, or coincidental keyword matches. A signal may belong to multiple book sets.

The import script is **not implemented in this change**. When added, it should load the default exports, validate their shape and unique UUIDs, verify every populated signal ID exists in `signals`, and upsert the sets transactionally. No records are inserted by adding these files.

**Current inventory: 52 sets — 21 books, 29 companies, and 2 standards-based sets (OWASP and WCAG).**

## Book source mapping (21 books)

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

## Standards-publication source mapping (2 groups)

- [`source-wcag.ts`](signal-sets/source-wcag.ts) — **WCAG (Web Content Accessibility Guidelines)** — W3C Web Accessibility Initiative's accessibility recommendations. The initial set is intentionally empty, and membership will be curated from cited WCAG accessibility criteria when those signals are reviewed. [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) and [W3C WCAG overview](https://www.w3.org/WAI/standards-guidelines/wcag/) are reference starting points; naming this set does not assert complete WCAG compliance or that the catalog currently covers every success criterion.
- [`source-owasp.ts`](signal-sets/source-owasp.ts) — **OWASP** — the nonprofit publisher of security standards and guidance, not an AI model provider or a company. Source-based memberships will be curated from [OWASP AI security audit](../signals/ai-engineering/OWASP-FOUR-SOURCE-AUDIT.md) (PR [#43](https://github.com/KiT-Maverik/iron-bro/pull/43)) and the [API security research bibliography](../docs/research/database-backend-api-publications.md) (PR [#42](https://github.com/KiT-Maverik/iron-bro/pull/42)). Example candidate signals: `AI-027`, `AI-028`, `AI-029`, `SE-005`, `SE-014`, `SE-019`, `SE-020`.

This set includes only signals actually supported by a cited OWASP publication. A mapped risk heading is not by itself a new signal, and OWASP references never imply a defect at OWASP or an obligation to implement every standard everywhere.
