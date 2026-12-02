# Refactoring Databases: Evolutionary Database Design — Iron Bro chapter audit

## Source and editorial method

- **Publication:** Scott W. Ambler and Pramod J. Sadalage, *Refactoring Databases: Evolutionary Database Design*, Addison-Wesley Professional, first edition, 2006. ISBN 978-0-321-29353-4.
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

| Chapter | PDF pages | Status | Notes |
| --- | --- | --- | --- |
| 1. Evolutionary Database Development | 22–33 | Analyzed, batch 1 | Database regression tests and version-controlled assets |
| 2. Database Refactoring | 34–49 | Analyzed, batch 1 | Three specific smells; semantic preservation and existing relational signals |
| 3. The Process of Database Refactoring | 50–68 | Analyzed, batch 1 | Compatibility, migrating values, consumer testing, reversible scripts |
| 4. Deploying into Production | 69–78 | Analyzed, batch 1 | Bundles, integration gates, rollback/verification, deprecated schema removal |
| 5. Database Refactoring Strategies | 79–96 | Analyzed, batch 1 | Migration IDs, synchronization trade-offs, access encapsulation, reproducibility |
| 6. Structural Refactorings | 97 onward | Pending, batch 2 | Examine all structural transformations |
| 7. Data Quality Refactorings | — | Pending, batch 2 | Examine constraints and formats |
| 8. Referential Integrity Refactorings | — | Pending, batch 2 | Examine integrity/deletion semantics |
| 9. Architectural Refactorings | — | Pending, batch 2 | Examine DB access boundaries |
| 10. Method Refactorings | — | Pending, batch 2 | Examine routines and triggers |
| 11. Transformations | — | Pending, batch 3 | Distinguish transformations from semantics-preserving refactorings |

## Batch 1 — Chapters 1–5

### Chapter 1 — Evolutionary Database Development (PDF pp. 22–33)
- **SQLA-025 (existing):** §1.3, pp. 28–29: DB-owned stored procedures, RI, triggers and validation logic need regression tests; mocked application tests alone are insufficient.
- **SQLA-024 (existing):** §1.4, p. 30: version schema DDL, data migration/load scripts, views, triggers, constraints, lookup/reference data and tests; §§1.5–1.6 discuss developer environments and cultural/tool limits.
- **Rejected as separate signals:** 'always use TDD', 'always use dedicated sandboxes', and 'all database changes must be iterative'. These are process preferences without a separate code-evidence mechanism; concrete reproducibility and verification defects map to existing records.

### Chapter 2 — Database Refactoring (PDF pp. 34–49)
- **DB-015 new:** §2.4, p. 43: multipurpose column stores independently meaningful attributes under a role discriminator; requires detection of incompatible simultaneous semantics.
- **DB-016 new:** §2.4, p. 43: multipurpose table conflates entities with different mandatory attributes and lifecycle constraints.
- **DB-017 new:** §2.4, p. 43: 'smart column' encodes independently actionable concepts in a scalar.
- **AR-015 existing:** §2.4, p. 43: independently updated customer information in several systems creates conflicting sources of truth. This directly supports AR-015; SQLA-028's narrower within-relation functional-dependency mechanism is *not* established by this example, so it was not attributed.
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

| Candidate or proposed blanket rule | Disposition / primary reason |
| --- | --- |
| Mandatory TDD for every database edit | Methodology choice; SQLA-025 captures missing executable contract verification |
| Mandatory isolated physical sandbox per developer | Context- and infrastructure-dependent process; SQLA-024 covers reproducibility failures |
| Every schema change must be evolutionary rather than coordinated | Operational choice; DB-008 checks actual mixed-version compatibility |
| Any table with many rows is defective | No performance evidence; DB-005 requires an observed workload/plan issue |
| 'Fear of change' as a standalone code smell | Sentiment is not directly inspectable repository evidence |
| Delimited collection stored in a column | Already SQLA-001; no duplicate |
| EAV/generic attributes in database | Already SQLA-006; no duplicate |
| Triggers must always implement schema synchronization | Historical preference, competing synchronization trade-offs already handled by DB-008 |
| Only fixed overnight deployment windows are acceptable | Depends on deployment constraints; no independently diagnostic code smell |
| Every database rollback must restore a full backup | Unsafe as universal advice; recovery strategy depends on write volume and recovery contract |
| All duplicated SQL snippets are always defects | Need evidence of harmful drift or repeated change; syntax repetition alone is insufficient |
| All hard-coded SQL must be replaced | SQL may be appropriate in a bounded, reviewed data-access layer |
| Every domain entity must have a DAO | Architectural style preference; effectiveness of access encapsulation matters |
| Every schema version must be one integer in one configuration table | Mechanism-specific 2006 technique; SQLA-024 tests actual reproducible history |
| A prescribed CCB meeting/approval cadence | Organizational process preference, not code-level defect |

A proposal's rejection does not reject the book's underlying concern; actionable variants were mapped to existing signals, where appropriate.

## Batch 1 changed records and disposition

- **New:** DB-015, DB-016, DB-017.
- **Existing substantively enriched and publication added:** DB-008, DB-009, SQLA-024, SQLA-025.
- **Existing publication only:** SQLA-008, SQLA-020, AR-015.
- **Rejected or folded into existing:** oversized table without measured workload, fear-of-change as a standalone code smell, unconditional TDD and DAO mandates, prescribed triggers or deployment windows, duplicate EAV/delimited fields signals, migration processes already covered by SQLA-024/DB-008.
- **Batch 1 total:** 3 new signals, 4 existing substantively enriched, 3 existing publication-only, and 15 distinct candidate rules rejected or folded into existing records.
- **Outstanding:** sequential audit of chapters 6–11; recheck coverage against concurrent catalog PRs and validate all references before final review.

All cited findings must be independently corroborated from inspected repository artifacts before an agent reports a concrete defect.
