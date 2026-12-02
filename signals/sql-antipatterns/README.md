# SQL Antipatterns — sequential source audit

Source: [Bill Karwin, SQL Antipatterns: Avoiding the Pitfalls of Database Programming (2010)](https://www.pragprog.com/titles/bksqla/), Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5. The supplied PDF is used for chapter/printed-page locators; the PDF itself is not committed.

## Batch 1 — first five substantive chapters

Chapter 1 (Introduction, pp. 13–23) describes scope and the pattern structure; read as context, not a standalone defect.

| Chapter | Disposition |
| --- | --- |
| 2. Jaywalking, 25–33 | SQLA-001: delimited relational references. |
| 3. Naive Trees, 34–53 | SQLA-002: workload mismatch; DB-001: repeated per-node queries when evidenced. |
| 4. ID Required, 54–64 | SQLA-003: missing domain uniqueness; SQLA-004: no effective key where identity required; DB-006: unsafe MAX(id)+1 allocation. No finding from id naming or surrogate keys alone. |
| 5. Keyless Entry, 65–72 | SQLA-005: missing effective referential integrity; DB-006: check-then-write race. |
| 6. Entity-Attribute-Value, 73–88 | SQLA-006: generic store replacing known relational fields. |

All five substantive chapters cover objective, problematic design, recognition, legitimate cases and remedies. The signals are independently authored review guidance rather than reproductions of the source. Modern database features (e.g. recursive queries or native JSON) must be assessed against the actual deployed engine; the book's 2010 vendor-support matrix is not current guidance.

## Batch 2 — chapters 7–11 (pp. 89–138)

| Chapter | Disposition |
| --- | --- |
| 7. Polymorphic Associations, 89–101 | SQLA-007; SQLA-005 enriched with supporting citation and scope boundary. |
| 8. Multicolumn Attributes, 102–109 | SQLA-008; SQLA-001 enriched with supporting citation and scope boundary. |
| 9. Metadata Tribbles, 110–121 | SQLA-009; distinguish deliberate partitioning/sharding/archival and fixed role columns. |
| 10. Rounding Errors, 123–130 | Existing CC-015 (PR #31) covers monetary storage/arithmetic. Cross-PR enrichment staged below; no duplicate record. |
| 11. 31 Flavors, 131–138 | SQLA-010; AR-015 enriched for separately maintained vocabularies. |

### Pending cross-PR attribution: CC-015

CC-015 exists on PR #31's separate branch, not in the ancestry of this PR. To preserve the user's separate-PR scope, do not copy the record or mutate PR #31 here. Once the branches are integrated, append the following to the existing `supportingPublications` array (retain the Clean Code reference):

```yaml
  - title: "Bill Karwin, SQL Antipatterns (2010), Ch. 10 — Rounding Errors, pp. 123–130"
    link: "https://www.pragprog.com/titles/bksqla/"
```

Extend the existing detection to inspect effective SQL column types and ORM conversions/aggregations: approximate binary representation may violate exact decimal requirements, including nonmonetary quantities. Extend remediation to choose DECIMAL/NUMERIC with sufficient precision/scale or validated fixed-point units, inspect rounding on conversion, and verify representative aggregates, range and migration results. Retain scientific/approximate measurement exceptions. This source supports the more general exact-decimal contract; do not treat every SQL FLOAT spelling as equivalent across engines. **Pending application to the canonical file**, not counted as an updated signal. No duplicate signal is created.

## Batch 3 — chapters 12–16 (pp. 139–189)

| Chapter | Disposition |
| --- | --- |
| 12. Phantom Files, 139–147 | SQLA-011: externally stored referenced objects without coordinated lifecycle. Includes deletion, isolation, rollback, backup/restore, access and reference validity. BLOBs are an option, not a mandate. |
| 13. Index Shotgun, 148–160 | SQLA-012: unjustified index maintenance; DB-005 enriched for missing or unusable access paths and workload-based index choice. |
| 14. Fear of the Unknown, 162–172 | SQLA-013: incorrect SQL three-valued logic; SQLA-014: ordinary stored values used as absence sentinels. Distinct mechanisms and fixes. |
| 15. Ambiguous Groups, 173–182 | SQLA-015: representative-row ambiguity, functional dependencies, tie handling and unrelated maxima. |
| 16. Random Selection, 183–189 | SQLA-016: expensive randomization; SQLA-017: sampling distribution mismatch; DB-002 enriched for loading all candidates in application memory. |

Editorial scope: keep query-plan evidence in DB-005; index-maintenance costs require separate evidence. SQLA-011 is specifically a persistent database-to-object reference lifecycle, not every non-atomic operation. SQLA-014 concerns persisted absence, not generic error return sentinels (RG-RT-020 in PR #30); no duplicate generic sentinel record. SQLA-015 differs from a generic uniqueness assumption (CC-014) by targeting selection of a row corresponding to a group extremum. The modern object-storage coordination, window-function and sampling alternatives are editorial remediation extensions; the source establishes the underlying failure mechanism. In particular, no 2010 vendor-support claims or off-by-one offset examples are copied as current recommendations.

## Batch 4 — chapters 17–21 (pp. 190–249)

| Chapter | Disposition |
| --- | --- |
| 17. Poor Man’s Search Engine, 190–203 | SQLA-018: search semantics and scale; DB-005 enriched for search access paths. |
| 18. Spaghetti Query, 204–213 | SQLA-019: forcing unrelated query responsibilities into one statement; DB-004 enriched for fan-out corrupting aggregates. |
| 19. Implicit Columns, 214–220 | SQLA-020: implicit schema/column contract; DB-003 enriched for excess projection. |
| 20. Readable Passwords, 222–233 | SQLA-021: recoverable or weak verifier storage; SE-004 enriched for credentials in SQL diagnostics. |
| 21. SQL Injection, 234–249 | SQLA-022: unsafe dynamic SQL including stored data and stored procedures; SE-002 enriched with a scope boundary. |

Modern security supplement: [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html). The 2010 book supports the failure mechanisms, but its general-purpose salted SHA-256 example and generic input filtering guidance are not copied as contemporary primary defenses. Use an adaptive password verifier and parameterization/strict structural allowlists respectively. Search indexing, CTEs and modern object mappings are contextual alternatives rather than blanket bans. No attack payloads or actual credentials are included.

## Remaining reading

- [x] Chapters 7–11
- [x] Chapters 12–16
- [x] Chapters 17–21
- [ ] Chapters 22–25 and Appendix A (normalization)
- [ ] Appendix B: bibliography review and final semantic deduplication

## Integration boundaries

Stacked on database/backend/API PR #42; updates DB-001 and DB-006 in this child rather than rewriting the parent branch. SQLA-prefixed IDs avoid collision with independently evolving DB IDs. CC-014 (PR #31) is a retrieval-side assumption; SQLA-003 is a schema-side missing domain uniqueness constraint. TY-006 addresses general invalid type states; SQLA-006 is specific to relational attribute representation. Do not report a shared root defect twice. Cross-PR catalog-wide deduplication and executable validation remain outstanding; comparison of DB-001–013 and relevant available sibling PR summaries/patches is not a complete catalog audit.
