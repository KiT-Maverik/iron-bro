# SQL Antipatterns — sequential source audit

Source: [Bill Karwin, SQL Antipatterns: Avoiding the Pitfalls of Database Programming (2010)](https://www.pragprog.com/titles/bksqla/), Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5. The supplied PDF is used for chapter/printed-page locators; the PDF itself is not committed.

## Batch 1 — first five substantive chapters

Chapter 1 (Introduction, pp. 13–23) describes scope and the pattern structure; read as context, not a standalone defect.

| Chapter                          | Disposition                                                                                                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2. Jaywalking, 25–33             | SQLA-001: delimited relational references.                                                                                                                                       |
| 3. Naive Trees, 34–53            | SQLA-002: workload mismatch; DB-001: repeated per-node queries when evidenced.                                                                                                   |
| 4. ID Required, 54–64            | SQLA-003: missing domain uniqueness; SQLA-004: no effective key where identity required; DB-006: unsafe MAX(id)+1 allocation. No finding from id naming or surrogate keys alone. |
| 5. Keyless Entry, 65–72          | SQLA-005: missing effective referential integrity; DB-006: check-then-write race.                                                                                                |
| 6. Entity-Attribute-Value, 73–88 | SQLA-006: generic store replacing known relational fields.                                                                                                                       |

All five substantive chapters cover objective, problematic design, recognition, legitimate cases and remedies. The signals are independently authored review guidance rather than reproductions of the source. Modern database features (e.g. recursive queries or native JSON) must be assessed against the actual deployed engine; the book's 2010 vendor-support matrix is not current guidance.

## Batch 2 — chapters 7–11 (pp. 89–138)

| Chapter                             | Disposition                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 7. Polymorphic Associations, 89–101 | SQLA-007; SQLA-005 enriched with supporting citation and scope boundary.                                            |
| 8. Multicolumn Attributes, 102–109  | SQLA-008; SQLA-001 enriched with supporting citation and scope boundary.                                            |
| 9. Metadata Tribbles, 110–121       | SQLA-009; distinguish deliberate partitioning/sharding/archival and fixed role columns.                             |
| 10. Rounding Errors, 123–130        | Existing CC-015 (PR #31) covers monetary storage/arithmetic. Cross-PR enrichment staged below; no duplicate record. |
| 11. 31 Flavors, 131–138             | SQLA-010; AR-015 enriched for separately maintained vocabularies.                                                   |

### Pending cross-PR attribution: CC-015

CC-015 exists on PR #31's separate branch, not in the ancestry of this PR. To preserve the user's separate-PR scope, do not copy the record or mutate PR #31 here. Once the branches are integrated, append the following to the existing `supportingPublications` array (retain the Clean Code reference):

```yaml
- title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 10 — Rounding Errors, pp. 123–130'
  link: 'https://www.pragprog.com/titles/bksqla/'
```

Extend the existing detection to inspect effective SQL column types and ORM conversions/aggregations: approximate binary representation may violate exact decimal requirements, including nonmonetary quantities. Extend remediation to choose DECIMAL/NUMERIC with sufficient precision/scale or validated fixed-point units, inspect rounding on conversion, and verify representative aggregates, range and migration results. Retain scientific/approximate measurement exceptions. This source supports the more general exact-decimal contract; do not treat every SQL FLOAT spelling as equivalent across engines. **Pending application to the canonical file**, not counted as an updated signal. No duplicate signal is created.

## Batch 3 — chapters 12–16 (pp. 139–189)

| Chapter                          | Disposition                                                                                                                                                                                              |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 12. Phantom Files, 139–147       | SQLA-011: externally stored referenced objects without coordinated lifecycle. Includes deletion, isolation, rollback, backup/restore, access and reference validity. BLOBs are an option, not a mandate. |
| 13. Index Shotgun, 148–160       | SQLA-012: unjustified index maintenance; DB-005 enriched for missing or unusable access paths and workload-based index choice.                                                                           |
| 14. Fear of the Unknown, 162–172 | SQLA-013: incorrect SQL three-valued logic; SQLA-014: ordinary stored values used as absence sentinels. Distinct mechanisms and fixes.                                                                   |
| 15. Ambiguous Groups, 173–182    | SQLA-015: representative-row ambiguity, functional dependencies, tie handling and unrelated maxima.                                                                                                      |
| 16. Random Selection, 183–189    | SQLA-016: expensive randomization; SQLA-017: sampling distribution mismatch; DB-002 enriched for loading all candidates in application memory.                                                           |

Editorial scope: keep query-plan evidence in DB-005; index-maintenance costs require separate evidence. SQLA-011 is specifically a persistent database-to-object reference lifecycle, not every non-atomic operation. SQLA-014 concerns persisted absence, not generic error return sentinels (RG-RT-020 in PR #30); no duplicate generic sentinel record. SQLA-015 differs from a generic uniqueness assumption (CC-014) by targeting selection of a row corresponding to a group extremum. The modern object-storage coordination, window-function and sampling alternatives are editorial remediation extensions; the source establishes the underlying failure mechanism. In particular, no 2010 vendor-support claims or off-by-one offset examples are copied as current recommendations.

## Batch 4 — chapters 17–21 (pp. 190–249)

| Chapter                               | Disposition                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 17. Poor Man’s Search Engine, 190–203 | SQLA-018: search semantics and scale; DB-005 enriched for search access paths.                                            |
| 18. Spaghetti Query, 204–213          | SQLA-019: forcing unrelated query responsibilities into one statement; DB-004 enriched for fan-out corrupting aggregates. |
| 19. Implicit Columns, 214–220         | SQLA-020: implicit schema/column contract; DB-003 enriched for excess projection.                                         |
| 20. Readable Passwords, 222–233       | SQLA-021: recoverable or weak verifier storage; SE-004 enriched for credentials in SQL diagnostics.                       |
| 21. SQL Injection, 234–249            | SQLA-022: unsafe dynamic SQL including stored data and stored procedures; SE-002 enriched with a scope boundary.          |

Modern security supplement: [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html). The 2010 book supports the failure mechanisms, but its general-purpose salted SHA-256 example and generic input filtering guidance are not copied as contemporary primary defenses. Use an adaptive password verifier and parameterization/strict structural allowlists respectively. Search indexing, CTEs and modern object mappings are contextual alternatives rather than blanket bans. No attack payloads or actual credentials are included.

## Batch 5 — chapters 22–25 and Appendix A (pp. 250–308)

| Source                            | Disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22. Pseudokey Neat-Freak, 250–258 | SQLA-023: gap-filling identity reassignment; DB-006: concurrent gap allocation; SQLA-027: result ordering distinct from surrogate identity. CA-023 covers serialized code identifiers, not runtime row identity reuse.                                                                                                                                                                                                                                                                    |
| 23. See No Evil, 259–265          | AR-014: unchecked database return status and exceptions; SE-004 and SE-017: safe diagnostic context and separation of internal SQL diagnostics from public errors. No duplicate error-handling signal.                                                                                                                                                                                                                                                                                    |
| 24. Diplomatic Immunity, 266–277  | SQLA-024: missing versioned schema reproduction; SQLA-025: missing database-owned contract verification; DO-003, TE-017 and TE-020 enriched for database documentation, negative cases and isolation.                                                                                                                                                                                                                                                                                     |
| 25. Magic Beans, 278–292          | SQLA-026: generic CRUD bypass of business operations; TE-006: domain testability. Related CC-036 (PR #31), CC-054 (PR #39) and CC-027 (PR #31) require separate-branch attribution review. Active Record is not prohibited.                                                                                                                                                                                                                                                               |
| Appendix A, 294–308               | SQLA-027: implicit row ordering; SQLA-028: functional dependencies and update anomalies; SQLA-029: independent relationship sets. SQLA-001, 003, 006, 007, 008, 020 and AR-015 enriched. 1NF repeating groups map to SQLA-001/008; 2NF/3NF/BCNF to SQLA-028; independent relationships in the 4NF/5NF examples to SQLA-029. DKNF and 6NF are contextual theory, not standalone defects. No mandatory highest normal form or unsupported generalization of the book's simplified examples. |

Appendix A figures A.2 (p. 299), A.3–A.5 (pp. 301–303) and A.6–A.7 (pp. 305–306) illustrate repeating groups, inconsistent repeated facts and independent relationships respectively. Assess actual functional/multivalued/join dependencies; the figures provide concrete examples, not proof that every ternary table is decomposable.

### Appendix B — bibliography (pp. 309–310)

Screened all 16 bibliography entries as possible future independent source audits. Particularly relevant: Codd's relational model paper; Celko's trees/hierarchies and SQL programming style; Goldberg's floating-point paper; Fowler's enterprise application architecture; Evans' domain-driven design; Gulutzan/Pelzer's SQL performance tuning; Schwartz et al.'s High Performance MySQL; and Tropashko's SQL Design Patterns. Remaining works cover general antipatterns, software engineering, security, Rails and OO design. Bibliography presence alone does not establish that a publication supports a specific signal; no uninspected secondary publication was added as direct evidence. Separate source research is outside this book audit.

### Remaining cross-PR attribution and integration

CC-015 remains staged above. For CC-027, CC-036 and CC-054, Chapter 25 (pp. 282–292) supports narrower persistence/domain coupling, bypassed policies and domain dependency boundaries; review their full canonical text before adding citations in owning branches or after merge. SQLA-026 targets a distinct reachable CRUD bypass rather than generic layer coupling. API-002 covers unstable pagination; SQLA-027 covers non-pagination order-dependent reads. CA-034 covers exclusion of generated migrations from review, not missing reproducible schema history. Do not copy sibling records into this child. Full cross-PR semantic audit and CI remain open.

## Independent review and enrichment (December 2, 2026)

All 29 SQLA records and the 15 pre-existing signal records modified by this PR were individually reviewed against the knowledge contract, their chapter mapping, contextual detection, false-positive safeguards and cross-signal boundaries. The new literature-derived records now explicitly carry `basis: literature-derived` (which does not assert that defects were observed in a real repository). Targeted edits improve database error handling, documentation traceability, negative-path and isolation tests, safe SQL construction and password migration edge cases. The DB-004 body bibliography was also reconciled with its frontmatter. No stable signal ID was changed and no new overlapping signal was introduced.

The supplied book was consulted in its first-printing text for the relevant mechanisms, including Chapter 23 (handling SQL API failures and non-public diagnostics), Chapter 25 (reachable CRUD bypass), and Appendix A (normalization, ordering and independent relationship sets). OWASP's current password-storage and SQL injection guidance was checked as a separate modern supplement; the 2010 book is not credited with today's password work factors or injection mitigations. This is an editorial review, **not** evidence that the repository's executable checks have passed. The local repository cannot be cloned in this environment, so workspace scripts and a full application build remain unexecuted. Cross-branch CC-015 and related sibling citations, moving parent PR #42 synchronization, and full catalog-wide deduplication remain follow-up items.

## Remaining reading

- [x] Chapters 7–11
- [x] Chapters 12–16
- [x] Chapters 17–21
- [x] Chapters 22–25 and Appendix A (normalization)
- [x] Appendix B: bibliography screened
- [ ] Final cross-PR semantic deduplication, pending attribution, parent synchronization and executable validation

## Integration boundaries

Stacked on database/backend/API PR #42; updates DB-001 and DB-006 in this child rather than rewriting the parent branch. SQLA-prefixed IDs avoid collision with independently evolving DB IDs. CC-014 (PR #31) is a retrieval-side assumption; SQLA-003 is a schema-side missing domain uniqueness constraint. TY-006 addresses general invalid type states; SQLA-006 is specific to relational attribute representation. Do not report a shared root defect twice. Cross-PR catalog-wide deduplication and executable validation remain outstanding; comparison of DB-001–013 and relevant available sibling PR summaries/patches is not a complete catalog audit.
