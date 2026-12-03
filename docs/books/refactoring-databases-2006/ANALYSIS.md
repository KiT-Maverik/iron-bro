# Refactoring Databases: Evolutionary Database Design — Iron Bro chapter audit

## Source and editorial method

- **Publication:** Scott W. Ambler and Pramod J. Sadalage, _Refactoring Databases: Evolutionary Database Design_, Addison-Wesley Professional, first edition, 2006. ISBN 978-0-321-29353-4.
- **Source inspected:** user-provided `db(17).pdf` (356 PDF pages; pagination below is **PDF page number**, not printed page number).
- **Publisher:** https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534
- **Repository baseline:** `master` (the repository's default `main` is an older snapshot without current `signals/`). Changes belong to one draft PR and one branch for the entire book.
- **Scope:** inspect every chapter sequentially in five-chapter batches, evaluate repository-visible evidence, distinguish contextual signals from fixes or rules, compare with existing catalog, and add source references for all qualifying matches.
- **Historical qualification:** this 2006 book predates contemporary schema-migration frameworks, database-generated columns, CDC and online migration tooling. Its preferences (notably triggers, fixed deployment windows and particular version numbering) are options, not present-day universal mandates.

## Complete table of contents (from supplied PDF)

1. **Evolutionary Database Development:** 1.1 Database Refactoring; 1.2 Evolutionary Data Modeling; 1.3 Database Regression Testing; 1.4 Configuration Management of Database Artifacts; 1.5 Developer Sandboxes; 1.6 Impediments to Evolutionary Database Development Techniques; 1.7 What You Have Learned.
2. **Database Refactoring:** 2.1 Code Refactoring; 2.2 Database Refactoring; 2.3 Categories of Database Refactorings; 2.4 Database Smells; 2.5 How Database Refactoring Fits In; 2.6 Making It Easier to Refactor Your Database Schema; 2.7 What You Have Learned.
3. **The Process of Database Refactoring:** 3.1 Verify That a Database Refactoring Is Appropriate; 3.2 Choose the Most Appropriate Database Refactoring; 3.3 Deprecate the Original Database Schema; 3.4 Test Before, During, and After; 3.5 Modify the Database Schema; 3.6 Migrate the Source Data; 3.7 Refactor External Access Program(s); 3.8 Run Your Regression Tests; 3.9 Version Control Your Work; 3.10 Announce the Refactoring; 3.11 What You Have Learned.
4. **Deploying into Production:** 4.1 Effectively Deploying Between Sandboxes; 4.2 Applying Bundles of Database Refactorings; 4.3 Scheduling Deployment Windows; 4.4 Deploying Your System; 4.5 Removing Deprecated Schema; 4.6 What You Have Learned.
5. **Database Refactoring Strategies:** 5.1 Smaller Changes Are Easier to Apply; 5.2 Uniquely Identify Individual Refactorings; 5.3 Implement a Large Change by Many Small Ones; 5.4 Have a Database Configuration Table; 5.5 Prefer Triggers over Views or Batch Synchronization; 5.6 Choose a Sufficient Transition Period; 5.7 Simplify Your Database Change Control Board (CCB) Strategy; 5.8 Simplify Negotiations with Other Teams; 5.9 Encapsulate Database Access; 5.10 Be Able to Easily Set Up a Database Environment; 5.11 Do Not Duplicate SQL; 5.12 Put Database Assets Under Change Control; 5.13 Beware of Politics; 5.14 What You Have Learned.
6. **Structural Refactorings:** Common Issues When Implementing Structural Refactorings; Drop Column; Drop Table; Drop View; Introduce Calculated Column; Introduce Surrogate Key; Merge Columns; Merge Tables; Move Column; Rename Column; Rename Table; Rename View; Replace LOB With Table; Replace Column; Replace One-To-Many With Associative Table; Replace Surrogate Key With Natural Key; Split Column; Split Table.
7. **Data Quality Refactorings:** Common Issues When Implementing Data Quality Refactorings; Add Lookup Table; Apply Standard Codes; Apply Standard Type; Consolidate Key Strategy; Drop Column Constraint; Drop Default Value; Drop Non-Nullable; Introduce Column Constraint; Introduce Common Format; Introduce Default Value; Make Column Non-Nullable; Move Data; Replace Type Code With Property Flags.
8. **Referential Integrity Refactorings:** Add Foreign Key Constraint; Add Trigger For Calculated Column; Access Program Update Mechanics; Drop Foreign Key Constraint; Introduce Cascading Delete; Introduce Hard Delete; Introduce Soft Delete; Introduce Trigger For History.
9. **Architectural Refactorings:** Add CRUD Methods; Add Mirror Table; Add Read Method; Encapsulate Table With View; Introduce Calculation Method; Introduce Index; Introduce Read-Only Table; Migrate Method From Database; Migrate Method To Database; Replace Method(s) With View; Replace View With Method(s); Use Official Data Source.
10. **Method Refactorings:** 10.1 Interface Changing Refactorings; 10.2 Internal Refactorings.
11. **Transformations:** Insert Data; Introduce New Column; Introduce New Table; Introduce View; Update Data.

Appendices: The UML Data Modeling Notation; Glossary; References and Recommended Reading; List of Refactorings and Transformations; Index.

## Complete chapter inventory

| Chapter                                | PDF pages | Status            | Notes                                                                                                                    |
| -------------------------------------- | --------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Evolutionary Database Development   | 22–33     | Analyzed, batch 1 | Database regression tests and version-controlled assets                                                                  |
| 2. Database Refactoring                | 34–49     | Analyzed, batch 1 | Three specific smells; semantic preservation and existing relational signals                                             |
| 3. The Process of Database Refactoring | 50–68     | Analyzed, batch 1 | Compatibility, migrating values, consumer testing, reversible scripts                                                    |
| 4. Deploying into Production           | 69–78     | Analyzed, batch 1 | Bundles, integration gates, rollback/verification, deprecated schema removal                                             |
| 5. Database Refactoring Strategies     | 79–96     | Analyzed, batch 1 | Migration IDs, synchronization trade-offs, access encapsulation, reproducibility                                         |
| 6. Structural Refactorings             | 97–163    | Analyzed, batch 2 | 17 named refactorings checked; keys, LOB fields, splits/merges, migration compatibility                                  |
| 7. Data Quality Refactorings           | 164–204   | Analyzed, batch 2 | 13 named refactorings checked; three new distinct signals                                                                |
| 8. Referential Integrity Refactorings  | 205–229   | Analyzed, batch 2 | 7 named refactorings checked; three new distinct signals                                                                 |
| 9. Architectural Refactorings          | 230–270   | Analyzed, batch 2 | 12 named refactorings checked; existing source-of-truth and cache signals enriched                                       |
| 10. Method Refactorings                | 271–285   | Analyzed, batch 2 | Six interface and eleven internal refactorings mapped to existing signals                                                |
| 11. Transformations                    | 286–301   | Analyzed, batch 3 | Five transformations checked; one new signal, six substantive source-linked enrichments, two publication-locator updates |

## Batch 1 — Chapters 1–5

### Chapter 1 — Evolutionary Database Development (PDF pp. 22–33)

- **SQLA-025 (existing):** §1.3, pp. 28–29: DB-owned stored procedures, RI, triggers and validation logic need regression tests; mocked application tests alone are insufficient.
- **SQLA-024 (existing):** §1.4, p. 30: version schema DDL, data migration/load scripts, views, triggers, constraints, lookup/reference data and tests; §§1.5–1.6 discuss developer environments and cultural/tool limits.
- **Rejected as separate signals:** 'always use TDD', 'always use dedicated sandboxes', and 'all database changes must be iterative'. These are process preferences without a separate code-evidence mechanism; concrete reproducibility and verification defects map to existing records.

### Chapter 2 — Database Refactoring (PDF pp. 34–49)

- **DB-015 new:** §2.4, p. 43: multipurpose column stores independently meaningful attributes under a role discriminator; requires detection of incompatible simultaneous semantics.
- **DB-016 new:** §2.4, p. 43: multipurpose table conflates entities with different mandatory attributes and lifecycle constraints.
- **DB-017 new:** §2.4, p. 43: 'smart column' encodes independently actionable concepts in a scalar.
- **AR-015 existing:** §2.4, p. 43: independently updated customer information in several systems creates conflicting sources of truth. This directly supports AR-015; SQLA-028's narrower within-relation functional-dependency mechanism is _not_ established by this example, so it was not attributed.
- **SQLA-008 existing:** §2.4, p. 43: repeated contact/address slots can misrepresent a variable-cardinality collection; distinct fixed roles remain valid.
- **SQLA-020 existing:** §2.2.3, p. 39: adding columns can break positional column consumers.
- **DB-008 existing:** §§2.2–2.2.3, pp. 36–39: shared databases with asynchronous application releases need compatible readers/writers and a transition period.
- **Rejected:** 'too many rows' as an unconditional smell: row count alone does not prove a plan or latency defect (DB-005 requires workload evidence). 'Fear of change' alone is sentiment, not inspectable code evidence. SQLA-001 and SQLA-006 already cover delimited collections and EAV, so no duplicate is created.

### Chapter 3 — The Process of Database Refactoring (PDF pp. 50–68)

- **DB-008 existing:** §3.3, pp. 56–57: preserve old/new consumers and deprecation scaffolding until safe removal; validate read/write compatibility.
- **DB-009 existing:** §§3.4.2 and 3.6, pp. 59, 63: verify actual value and relationship preservation, not just that backfill ran.
- **SQLA-025 existing:** §3.4, pp. 58–59: test constraints, default values, routines, views, bidirectional synchronizers and external consumer contracts.
- **SQLA-024 existing:** §§3.5–3.9, pp. 61–67: separate focused migration scripts, unique IDs, migration ordering and source-controlled artifacts.
- **Rejected:** every refactor must use the book's sample Oracle triggers or TDD sequence. They are illustrative 2006 implementations; DB-008 covers the required compatibility property.

### Chapter 4 — Deploying into Production (PDF pp. 69–78)

- **SQLA-024 existing:** §§4.1–4.2, pp. 70–73: reproducible ordered schema/data changes across independently versioned environments.
- **SQLA-025 existing:** §§4.1, 4.4–4.5, pp. 70, 75–77: verify deployments, production-safe checks, and consumers before retiring old schema.
- **DB-008 existing:** §4.5, p. 77: remove deprecated schema only after verified client cutover; do not keep temporary compatibility indefinitely.
- **Rejected:** 'deploy only in fixed overnight windows' and 'all rollbacks must restore a backup'. The book offers contextual operational practices, not inspectable universal flaws; destructive migrations require their own documented recovery trade-offs.

### Chapter 5 — Database Refactoring Strategies (PDF pp. 79–96)

- **SQLA-024 existing:** §§5.1–5.4 and 5.10–5.12, pp. 80–84, 91–93: small ordered changes, unique IDs, reliable environment rebuild, controlled schema assets.
- **DB-008 existing:** §§5.5–5.6, pp. 85–87: synchronization during transition; assess trigger cycles/deadlocks, view support and batch staleness, not a blanket 'always triggers'.
- **AR-015 existing:** §5.5, p. 85: unsynchronized dual schema storage creates conflicting writable copies of a fact. DB-008 and DB-009 retain precedence for a specific migration compatibility/backfill defect; do not report both on identical evidence.
- **Rejected:** strict bans on duplicate SQL and hard-coded SQL, mandated DAO classes, schema table containing only one numeric version, specific change-control board approval cadence. Evidence of real duplicated source-of-truth or brittle consumer coupling is needed before raising a finding.

### Rejected or folded candidates — 15 distinct hypotheses

| Candidate or proposed blanket rule                                  | Disposition / primary reason                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Mandatory TDD for every database edit                               | Methodology choice; SQLA-025 captures missing executable contract verification              |
| Mandatory isolated physical sandbox per developer                   | Context- and infrastructure-dependent process; SQLA-024 covers reproducibility failures     |
| Every schema change must be evolutionary rather than coordinated    | Operational choice; DB-008 checks actual mixed-version compatibility                        |
| Any table with many rows is defective                               | No performance evidence; DB-005 requires an observed workload/plan issue                    |
| 'Fear of change' as a standalone code smell                         | Sentiment is not directly inspectable repository evidence                                   |
| Delimited collection stored in a column                             | Already SQLA-001; no duplicate                                                              |
| EAV/generic attributes in database                                  | Already SQLA-006; no duplicate                                                              |
| Triggers must always implement schema synchronization               | Historical preference, competing synchronization trade-offs already handled by DB-008       |
| Only fixed overnight deployment windows are acceptable              | Depends on deployment constraints; no independently diagnostic code smell                   |
| Every database rollback must restore a full backup                  | Unsafe as universal advice; recovery strategy depends on write volume and recovery contract |
| All duplicated SQL snippets are always defects                      | Need evidence of harmful drift or repeated change; syntax repetition alone is insufficient  |
| All hard-coded SQL must be replaced                                 | SQL may be appropriate in a bounded, reviewed data-access layer                             |
| Every domain entity must have a DAO                                 | Architectural style preference; effectiveness of access encapsulation matters               |
| Every schema version must be one integer in one configuration table | Mechanism-specific 2006 technique; SQLA-024 tests actual reproducible history               |
| A prescribed CCB meeting/approval cadence                           | Organizational process preference, not code-level defect                                    |

A proposal's rejection does not reject the book's underlying concern; actionable variants were mapped to existing signals, where appropriate.

## Batch 1 changed records and disposition

- **New:** DB-015, DB-016, DB-017.
- **Existing substantively enriched and publication added:** DB-008, DB-009, SQLA-024, SQLA-025.
- **Existing publication only:** SQLA-008, SQLA-020, AR-015.
- **Rejected or folded into existing:** oversized table without measured workload, fear-of-change as a standalone code smell, unconditional TDD and DAO mandates, prescribed triggers or deployment windows, duplicate EAV/delimited fields signals, migration processes already covered by SQLA-024/DB-008.
- **Batch 1 total:** 3 new signals, 4 existing substantively enriched, 3 existing publication-only, and 15 distinct candidate rules rejected or folded into existing records.
- **After batch 1:** chapters 6–10 were scheduled next; their completed review is detailed below. Chapter 11 and the final cross-catalog audit remain outstanding.

## Batch 2 — Chapters 6–10

**Book coverage after batch:** 10 of 11 chapters; no chapters skipped. **New:** DB-018–DB-023 (6). **Existing substantively enriched:** SQLA-003, SQLA-005, SQLA-014, REL-013, AR-010, AR-019, AR-027, DB-015, DB-016, DB-017, DB-008, DB-009, AR-015, AR-026, AR-005 (15). **Existing updated with Supporting Publications only:** SQLA-004, SQLA-010, SQLA-012, SQLA-028 (4). New signal IDs remain in the canonical database category rather than book-specific folders.

### Chapter 6 — Structural Refactorings (source PDF pp. 97–163)

The chapter explicitly cautions about trigger cycles and reversible migrations. Split/merge and naming changes are **techniques**, not themselves defects. In source PDF p. 148 the authors warn that speculative associative tables add joins; pp. 139–143 distinguish opaque LOB storage from independently addressable fields.

| Reviewed refactoring                       | Disposition and evidence gate                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Drop Column                                | DB-008, DB-009, AR-019 — active consumers and preservation before removal                  |
| Drop Table                                 | DB-009, AR-019 — historical data and required consumers before retirement                  |
| Drop View                                  | AR-019, AR-027 — compatibility and access-control boundary                                 |
| Introduce Calculated Column                | REL-013 / AR-015 — derived value refresh/consistency when actually required                |
| Introduce Surrogate Key                    | SQLA-003, SQLA-004 — retain actual business key uniqueness and stable row identity         |
| Merge Columns                              | DB-015, DB-009 — verify that merged facts are semantically identical, avoid precision loss |
| Merge Tables                               | DB-016 — confirm entity cohesion and retained security/read boundaries                     |
| Move Column                                | SQLA-028, DB-009 — functional dependency and relation-aware migration                      |
| Rename Column                              | DB-008, SQLA-020 — old clients and ordinal access                                          |
| Rename Table                               | DB-008, AR-019 — preserve supported schema contracts                                       |
| Rename View                                | DB-008, AR-019 — preserve old queries/views until compatible                               |
| Replace LOB With Table                     | DB-017 — decompose only independently useful data, not opaque payloads                     |
| Replace Column                             | DB-009 — avoid invalid type casts, truncation and broken references                        |
| Replace One-To-Many With Associative Table | AR-010 — future cardinality alone is speculative                                           |
| Replace Surrogate Key With Natural Key     | SQLA-004, SQLA-003 — stable candidate keys and dependent foreign keys                      |
| Split Column                               | DB-015, DB-017 — distinguish overloaded meanings/structured values from cohesive scalars   |
| Split Table                                | DB-016 — independent lifecycle, access control and payload trade-offs                      |

### Chapter 7 — Data Quality Refactorings (source PDF pp. 164–204)

Common issues include broken constraints, hard-coded view predicates, stored routines, ORM mappings and external code during data changes (PDF pp. 164–165). Stronger diagnosis comes from demonstrated inconsistent meaning or an enforcement gap, not from prescribing a preferred physical schema.

| Reviewed refactoring                  | Disposition and evidence gate                                             |
| ------------------------------------- | ------------------------------------------------------------------------- |
| Add Lookup Table                      | SQLA-010, DB-021 — mutable canonical reference codes and integrity        |
| Apply Standard Codes                  | NEW DB-020 — equivalent domain codes represented inconsistently           |
| Apply Standard Type                   | DB-009, DB-020 — preserve type, precision and meaning during conversion   |
| Consolidate Key Strategy              | SQLA-003, SQLA-004 — candidate identity plus dependent references         |
| Drop Column Constraint                | DB-021 — avoid removing a common invariant without equivalent enforcement |
| Drop Default Value                    | SQLA-014 — a formerly assumed value may have meaning to old consumers     |
| Drop Non-Nullable                     | SQLA-014 / DB-021 — model true optionality, do not force sentinels        |
| Introduce Column Constraint           | NEW DB-021 — shared persistent value invariant missing across writers     |
| Introduce Common Format               | NEW DB-020 — normalization ambiguity, multi-format querying               |
| Introduce Default Value               | SQLA-014 — avoid replacing meaningful unknown with fake known             |
| Make Column Non-Nullable              | DB-021, SQLA-014 — validate semantics and historical nulls                |
| Move Data                             | DB-009 — relationship-aware and lossless backfill                         |
| Replace Type Code With Property Flags | NEW DB-022 — overlapping roles cannot safely be mutually exclusive codes  |

### Chapter 8 — Referential Integrity Refactorings (source PDF pp. 205–229)

The cascading-deletion example explicitly warns about large unintended deletions and deadlocks (PDF p. 216). Soft delete requires adjusting reads and delete writers (p. 225). History tracking must cover required writes and actor context (pp. 227–229). These are independent investigable failure modes.

| Reviewed refactoring              | Disposition and evidence gate                                                 |
| --------------------------------- | ----------------------------------------------------------------------------- |
| Add Foreign Key Constraint        | SQLA-005 — enforced required parent relationships                             |
| Add Trigger For Calculated Column | AR-015, REL-013 — derived value recomputation and multi-writer consistency    |
| Drop Foreign Key Constraint       | SQLA-005 — whether substitute integrity works across actual writers           |
| Introduce Cascading Delete        | NEW DB-018 — destructive cascade crosses independent lifecycle                |
| Introduce Hard Delete             | No new: historical retention is requirement-specific; SQLA-005 for references |
| Introduce Soft Delete             | NEW DB-019 — active-row contract bypass; REL-006 for bounded retention        |
| Introduce Trigger For History     | NEW DB-023 — required change history misses writers or actor information      |

### Chapter 9 — Architectural Refactorings (source PDF pp. 230–270)

The book presents multiple database access patterns and acknowledges trade-offs of each. Mirrored and batch-populated read models have explicit staleness costs; no blanket prohibition on replicas or requirement for stored procedures is justified.

| Reviewed refactoring         | Disposition and evidence gate                                                  |
| ---------------------------- | ------------------------------------------------------------------------------ |
| Add CRUD Methods             | AR-027 — only a defined encapsulation/authorization boundary                   |
| Add Mirror Table             | REL-013, AR-015 — read freshness versus independently writable sources         |
| Add Read Method              | AR-027, DB-019 — centralize active-record filters when contract requires       |
| Encapsulate Table With View  | AR-027 — avoid coupling to physical schema, preserve updatable-view exceptions |
| Introduce Calculation Method | AR-005, AR-015 — meaningful shared calculation; DB placement is a trade-off    |
| Introduce Index              | SQLA-012 — index has justified read benefit versus write upkeep                |
| Introduce Read-Only Table    | REL-013 — bounded lag on derived materialized read model                       |
| Migrate Method From Database | AR-005, AR-027 — portability and scaling trade-off, not mandatory              |
| Migrate Method To Database   | AR-005, AR-027 — shared execution and data-locality trade-off                  |
| Replace Method(s) With View  | AR-027 — accessible query interface when semantics preserved                   |
| Replace View With Method(s)  | AR-027 — capabilities and security contracts, not style ban                    |
| Use Official Data Source     | AR-015 — authoritative data ownership versus local copies                      |

### Chapter 10 — Method Refactorings (source PDF pp. 271–285)

Chapter 10 explicitly differentiates interface-changing stored routines from internal refactors. Interface changes require client migration; internal changes are conventional source-code refactorings and do not justify duplicate database-specific signals.

| Reviewed refactoring                                 | Disposition and evidence gate                                                    |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| 10.1.1 Add Parameter                                 | DB-008 — signature compatibility during parallel deployment                      |
| 10.1.2 Parameterize Method                           | AR-005, AR-010 — appropriate abstraction, avoid speculative parameters           |
| 10.1.3 Remove Parameter                              | AR-019 — remove deprecated signature only after client migration                 |
| 10.1.4 Rename Method                                 | DB-008, AR-019 — staged compatible routine names                                 |
| 10.1.5 Reorder Parameters                            | DB-008 — ordinal callers and changed meaning                                     |
| 10.1.6 Replace Parameter with Explicit Methods       | DB-008, AR-005 — validate behavior and public compatibility                      |
| 10.2.1 Consolidate Conditional Expression            | AR-005 — focused decision logic, no arbitrary syntax ban                         |
| 10.2.2 Decompose Conditional                         | AR-005 — extract meaningful predicate/behavior boundaries                        |
| 10.2.3 Extract Method                                | AR-005 — cohesive stored routines; avoid gratuitous indirection                  |
| 10.2.4 Introduce Variable                            | No new: local readability improvement is context-dependent                       |
| 10.2.5 Remove Control Flag                           | No new: investigate only demonstrated confusing control flow                     |
| 10.2.6 Remove Middle Man                             | AR-026, AR-019 — unnecessary forwarding except live compatibility wrappers       |
| 10.2.7 Rename Parameter                              | No new: name alone needs substantive diagnostic consequence                      |
| 10.2.8 Replace Literal with Table Lookup             | AR-015 — centralize mutable domain values only when independent copies may drift |
| 10.2.9 Replace Nested Conditional with Guard Clauses | AR-005 — comprehensibility and semantic preservation                             |
| 10.2.10 Split Temporary Variable                     | No new: repeated unrelated meanings may impair readability; no universal ban     |
| 10.2.11 Substitute Algorithm                         | No new: algorithm replacement is a technique, not an independent flaw            |

### Rejected or folded proposals — 12 distinct blanket rules

| Proposed rule                                                           | Reason not promoted as a new signal                                                      |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Always prefer surrogate keys over natural keys (or vice versa)          | Both have valid uses; enforce stable identity and domain uniqueness (SQLA-003/004)       |
| Always split every structured LOB                                       | Opaque payloads consumed atomically can be valid (DB-017)                                |
| Always normalize/denormalize tables and columns                         | Workload and functional dependencies determine real issues (DB-016, SQLA-028)            |
| Introduce associative tables in anticipation of any many-to-many future | Book itself warns of overbuilding without a credible need (AR-010)                       |
| Every datum must use a new lookup table                                 | Stable enums and genuinely fixed value domains can be suitable (SQLA-010)                |
| Every type code must become boolean property columns                    | Closed exclusive states are valid; changing traits may prefer membership tables (DB-022) |
| Every database should forbid all NULL and provide defaults              | Absence can be meaningful; sentinel defaults may corrupt meaning (SQLA-014)              |
| Every relationship must cascade deletes                                 | Wrong ownership can destroy independently valuable entities (DB-018)                     |
| Hard delete always wrong, or soft delete always right                   | Retention, privacy, freshness and lifecycle requirements vary (DB-019)                   |
| All history tracking must use triggers                                  | Temporal tables, CDC, outbox and service-bound enforcement can be equivalent (DB-023)    |
| All database access must use stored CRUD procedures/views               | The book provides options; require evidence of a real bypass (AR-027)                    |
| All business logic must move either into or out of the database         | Performance, reusability, portability and deployment contracts vary (AR-005)             |

### Batch 2 completion and outstanding work

- **6 new signals**, **15 existing signals substantively enriched**, **4 existing signals with source attribution only**, **12 rejected blanket rules**. All findings have code/repository-evidence gates and allow legitimate alternatives.
- **Chapter 6:** no new ID; structural problems and migration techniques map to existing signals.
- **Chapter 7:** DB-020, DB-021, DB-022 new; formats, writer-side constraints and combinable traits are independent diagnostic mechanisms.
- **Chapter 8:** DB-018, DB-019, DB-023 new; deletion ownership, active-row visibility and history completeness require different checks and remediations.
- **Chapters 9–10:** no new ID; supplement existing cache, source-of-truth, architecture, compatibility and decomposition signals.
- **Next:** Chapter 11 (Transformations; source PDF p. 286 onward), then full deduplication/source/metadata audit and PR readiness checks.
- **Caution:** repository-file checks are static editorial/metadata checks; no claim is made that all application CI jobs have passed unless GitHub actually reports them.

## Batch 3 — Chapter 11: Transformations (source PDF pp. 286–301)

The authors distinguish **transformations**, which deliberately add or change database semantics, from semantics-preserving refactorings. This chapter contains **five** operations, all read directly in the supplied PDF. Its SQL examples illustrate migration and consumer-update considerations; they should not be elevated to production-ready SQL templates or universal architecture mandates.

| Transformation       | Source PDF                        | Disposition and signal-evidence boundary                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Insert Data          | pp. 287–290, Figure 11.1 (p. 288) | **Existing SQLA-024 substantially enriched:** released reference-data inserts must be reproducible. **Existing AR-015 substantially enriched:** new `AccountType` values can leave separately maintained Java enum/SQL filter definitions stale. A new lookup row alone is not a code smell.                                                                                                                                                                                                                         |
| Introduce New Column | pp. 291–292, Figure 11.2          | **NEW DB-024:** mass backfill scope must correspond to actual data semantics; example sets `CountryCode='USA'` for all null rows, which is valid only with an established uniform-country precondition. **Existing DB-021 publication locator extended** for shared invariants; SQLA-005 referenced for enforcing the new parent relationship.                                                                                                                                                                       |
| Introduce New Table  | pp. 293–294, Figure 11.3          | **Existing SQLA-005 publication locator extended** for the newly introduced relationship; AR-015 covers situations where a new table replicates an independently authoritative customer data source. Adding a legitimate table is not an independent defect.                                                                                                                                                                                                                                                         |
| Introduce View       | pp. 295–298, Figure 11.4 (p. 296) | **Existing AR-027 substantively enriched:** views can be intentional access/compatibility boundaries but need actual grants and consumers checked. **Existing SQLA-025 substantively enriched:** verify aggregated view output using representative data. **Existing DB-004 substantively enriched:** Figure 11.4 joins independent Account/Insurance child relations before `SUM`, which can multiply results. This is expressly an **editorial analysis of the example**; the book does not diagnose this failure. |
| Update Data          | pp. 299–301, Figure 11.5 (p. 300) | **NEW DB-024** covers consequential bulk updates whose target set is not validated against requirements. **Existing DB-020 substantively enriched:** a renamed `AccountType.Name` can strand literal comparisons in views and validators. **AR-015** also covers duplicated reference vocabulary across independent consumers.                                                                                                                                                                                       |

### New signal and overlaps

- **DB-024 — Bulk Data Transformation Lacks a Verified Target Scope:** distinct from SQLA-024 (missing versioned/reproducible migration), DB-009 (read cutover before verified backfill), SQLA-025 (database-owned behavior lacks test coverage), API-019 (broad destructive API endpoint), DB-014 (non-atomic persistence) and DB-013 (row-by-row bulk writes). DB-024 demands a concrete, consequential gap in targeting **and** adequate safeguards, rather than banning all global updates.
- **Substantively enriched existing signals:** SQLA-024, AR-015, SQLA-025, DB-004, AR-027, DB-020 (**6**).
- **Publication locator extended only:** SQLA-005, DB-021 (**2**); both had already been cited for other book chapters.
- **New:** DB-024 (**1**). No duplicate of the five transformation names was created.

### Rejected/folded Chapter 11 candidate rules

| Proposal                                                                     | Decision                                                                                                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Each INSERT/UPDATE/DDL statement should itself generate a new signal         | Not a recurring problem without a concrete wrong engineering decision; techniques are not defects                                                              |
| Every bulk `UPDATE` must have `WHERE`                                        | A deliberate full-table update can be correct; DB-024 instead checks **actual intended population**                                                            |
| Every new column must receive a fixed non-null default                       | Can destroy meaningful unknowns; existing SQLA-014 and DB-021 provide contextual checks                                                                        |
| Every new lookup value should require manual enum edits in every application | Repeating independent sources can drift (AR-015); central lookup consumers or versioned compatibility models are valid                                         |
| Every view should be replaced by stored methods, or vice versa               | Architectural trade-off, already contextualized in AR-027                                                                                                      |
| Every multi-table aggregate is defective                                     | A safe aggregation strategy depends on cardinality and query grain; existing DB-004 covers independently repeating joins                                       |
| The supplied SQL examples are proven safe at arbitrary production scale      | Illustrative source examples lack universal assumptions for cardinality, foreign keys, transaction boundaries and data distributions; no automatic endorsement |

The book's Appendix on UML data-model notation (source PDF pp. 302 onward) defines PK/FK/alternate key and multiplicity notation; this is supplementary modeling reference, not an independently diagnosable smell. Its relevant constraints are already covered by SQLA-003, SQLA-004 and SQLA-005.

### Source fidelity notes

- The source explicitly warns, in `Update Data`, that only the **correct** rows and attributes should change; using preview checks, idempotency guards and postconditions in DB-024 is additional modern editorial advice, not a quoted 2006 procedure.
- The `CountryCode='USA'` backfill and `CustomerPortfolio` aggregate view are examples in the book, not evidence that the authors condemn those statements. Report risks only if real repository requirements contradict the assumed data domain or join grain.
- `Introduce View` supports deliberate access encapsulation and privilege restriction, **not** a guarantee that a view always enforces user authorization.
- The source's use of JDBC, Hibernate, PL/SQL and Oracle utilities reflects its 2006 context; signals are framed in terms of broader persistence semantics.

### Coverage status after Batch 3

All **11 / 11 chapters** reviewed. Across the complete PR: **10 new signal IDs DB-015–DB-024**, including DB-024 from Chapter 11. Final independent validation of all changed records and the PR is recorded in the section below when available. No chapter was skipped.

## Final cross-chapter audit — 2 December 2026

### Inventory and coverage

- **11 / 11 chapters analyzed** from the user-provided **356-page original PDF**. Chapter 6–10 coverage lists all 66 named refactorings; chapter 11 lists all five transformations. Appendix UML notation was reviewed for key/reference overlap, with no independent new signal.
- **New signal files:** DB-015, DB-016, DB-017, DB-018, DB-019, DB-020, DB-021, DB-022, DB-023, DB-024 (**10 total**).
- **Pre-existing signal files substantively enriched:** DB-004, DB-008, DB-009, AR-005, AR-010, AR-015, AR-019, AR-026, AR-027, REL-013, SQLA-003, SQLA-005, SQLA-014, SQLA-024, SQLA-025 (**15 total**).
- **Pre-existing signal files with publication attribution only:** SQLA-004, SQLA-008, SQLA-010, SQLA-012, SQLA-020, SQLA-028 (**6 total**).
- Total: **31 signal documents** plus this analysis document = **32 changed files**.
- The audit recorded **15** candidate rules rejected/folded in Batch 1, **12** in Batch 2 and **7** in Batch 3. These are editorial candidate decisions, not a statistical measure of all possible ideas in the book.

### Semantic-uniqueness checks

| New signal | Distinct diagnostic mechanism                                                      | Nearest existing coverage (do not double-report same evidence)                      |
| ---------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| DB-015     | One stored column conflates incompatible independent business facts                | SQLA-001 for packed collections; DB-017 for encoded fields                          |
| DB-016     | One table hosts entity kinds with divergent invariants but no effective separation | SQLA-006 for EAV; SQLA-028 for functional-dependency anomalies                      |
| DB-017     | Encoded scalar hides independently queried/constrained domain attributes           | SQLA-001 for packed relational lists; DB-015 for multiple different meanings        |
| DB-018     | Enforced cascade removes separately owned/lifecycle-independent records            | SQLA-005 for _missing_ required referential integrity                               |
| DB-019     | Soft-deletion visibility/lifecycle contract inconsistent across normal paths       | REL-006 for retention growth, not visibility                                        |
| DB-020     | Same domain value persists under uncoordinated equivalent encodings                | SQLA-010 for vocabulary in DDL; AR-015 for multiple independently edited sources    |
| DB-021     | Shared scalar business invariant can be bypassed by some database writers          | SQLA-003 for business uniqueness; SQLA-005 for FK/parent validity                   |
| DB-022     | Independently combinable traits encoded as a mutually exclusive type set           | DB-015 for an overloaded field with unrelated facts                                 |
| DB-023     | Audit-required mutations lack complete history/actor attribution                   | SQLA-025 for no execution-level verification of database guarantees                 |
| DB-024     | Consequential bulk DML targets an unverified/wrong row population                  | SQLA-024 for reproducibility; DB-009 for cutover; API-019 for destructive API scope |

All new documents are **investigation leads**, not automatic defects. Each describes inspectable repository constructs, causal risks, false-positive gates and an implementation-level remedy.

### Source-fidelity review

- Reopened the actual supplied PDF and checked the explicitly cited examples for the 10 new signals: database smells (**PDF p. 43**); standard codes and common formats (**pp. 169, 189–191**); column constraints (**p. 186**); combinable type properties (**p. 200**); cascade deletion (**p. 216 onward**); soft delete (**pp. 223–225**); change history (**pp. 227–229**); final transformations (**pp. 286–301**).
- The final chapter's _Figure 11.2_ backfill (PDF p. 292) and _Figure 11.4_ aggregate view (PDF p. 296) are examples, not explicit author warnings. DB-024 and DB-004 transparently distinguish our contextual risk analysis from the authors' stated instructions.
- The named historical Oracle/JDBC/Hibernate implementation choices remain **illustrative**, not mandatory modernization advice. Triggers, views, stored methods, hard/soft deletion and denormalization are evaluated conditionally.
- Every changed signal contains the structured publication reference to the 2006 book; records cite an appropriate chapter, section, named example or source-PDF page range. The published source URL is the same official InformIT/Pearson title/ISBN entry for all.
- Each new signal and materially updated existing signal contains a Problem, Consequences, Detection, Remediation and Exceptions section; no new `legacyId` was invented.

### Repository validation and limitations

- **Static audit performed:** 31 changed signal files checked for file-name/ID agreement, a single structured book citation, supporting-publication URL, required YAML header fields, allowed canonical categories, and key diagnostic headings. No substantive format/metadata error detected. The two full-title bibliography labels DB-018 and DB-019 were also manually verified after a narrow short-title checker produced false alarms.
- **Catalog overlap:** checked against existing database, SQL-antipattern, architecture, reliability and API signals, including the newer `master` branch. DB-015–DB-024 did not conflict with existing DB filenames at the time of this audit. A final recheck is still prudent if concurrent PRs change the catalog before merge.
- **Pull request:** single draft [PR #70](https://github.com/KiT-Maverik/iron-bro/pull/70) targeting `master`; no open inline review threads or PR comments were returned; GitHub REST reported clean mergeability at inspection time.
- **Automated validation limitation:** no GitHub Actions PR/push workflow runs or combined status checks were returned for the reviewed head. Repository-wide executable build, formatting and test commands were **not run**, because the container cannot fetch the remote repository. Therefore **CI is unverified**, not claimed to pass. Only source/metadata editorial validation is established.
- **Source and data limitations:** no real application database or production incident was inspected; findings are literature-derived proposals. Bibliographic chapter locators were inspected from the provided PDF, but no external claim of official modern endorsement has been made.
- **Open technical questions:** none that block adding the reviewed signals. The remaining operational work is ordinary human PR review and any repository CI required by the maintainer; do not treat missing CI as an implicit pass.

**Full-book analysis and substantive editorial review complete. Do not merge without explicit owner approval.**

All cited findings must be independently corroborated from inspected repository artifacts before an agent reports a concrete defect.
