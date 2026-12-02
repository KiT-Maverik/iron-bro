# Refactoring Databases: Evolutionary Database Design — Iron Bro chapter audit

## Source and editorial method

- **Publication:** Scott W. Ambler and Pramod J. Sadalage, *Refactoring Databases: Evolutionary Database Design*, Addison-Wesley Professional, first edition, 2006. ISBN 978-0-321-29353-4.
- **Source inspected:** user-provided `db(17).pdf` (356 PDF pages; pagination below is **PDF page number**, not printed page number).
- **Publisher:** https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534
- **Repository baseline:** `master` (the repository's default `main` is an older snapshot without current `signals/`). Changes belong to one draft PR and one branch for the entire book.
- **Scope:** inspect every chapter sequentially in five-chapter batches, evaluate repository-visible evidence, distinguish contextual signals from fixes or rules, compare with existing catalog, and add source references for all qualifying matches.
- **Historical qualification:** this 2006 book predates contemporary schema-migration frameworks, database-generated columns, CDC and online migration tooling. Its preferences (notably triggers, fixed deployment windows and particular version numbering) are options, not present-day universal mandates.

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
- **SQLA-028 existing:** §2.4, p. 43: duplicated independently writable facts can disagree; check domain ownership and functional dependencies, not mere denormalization.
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
- **AR-015 existing (candidate not independently amended):** §5.5, p. 85: dual schema storage can create divergent writable facts. The narrower existing DB-008 and DB-009 already cover the actionable migration risk; avoid duplicate findings.
- **Rejected:** strict bans on duplicate SQL and hard-coded SQL, mandated DAO classes, schema table containing only one numeric version, specific change-control board approval cadence. Evidence of real duplicated source-of-truth or brittle consumer coupling is needed before raising a finding.

## Batch 1 changed records and disposition

- **New:** DB-015, DB-016, DB-017.
- **Existing substantively enriched and publication added:** DB-008, DB-009, SQLA-024, SQLA-025.
- **Existing publication only:** SQLA-008, SQLA-020, SQLA-028.
- **Rejected or folded into existing:** oversized table without measured workload, fear-of-change as a standalone code smell, unconditional TDD and DAO mandates, prescribed triggers or deployment windows, duplicate EAV/delimited fields signals, migration processes already covered by SQLA-024/DB-008.
- **Batch 1 total:** 3 new signals, 4 existing substantively enriched, 3 existing publication-only; other concerns rejected or deduplicated as listed above.
- **Outstanding:** sequential audit of chapters 6–11; recheck coverage against concurrent catalog PRs and validate all references before final review.

All cited findings must be independently corroborated from inspected repository artifacts before an agent reports a concrete defect.
