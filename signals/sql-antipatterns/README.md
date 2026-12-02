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

## Remaining reading

- [ ] Chapters 7–11
- [ ] Chapters 12–16
- [ ] Chapters 17–21
- [ ] Chapters 22–25 and Appendix A (normalization)
- [ ] Appendix B: bibliography review and final semantic deduplication

## Integration boundaries

Stacked on database/backend/API PR #42; updates DB-001 and DB-006 in this child rather than rewriting the parent branch. SQLA-prefixed IDs avoid collision with independently evolving DB IDs. CC-014 (PR #31) is a retrieval-side assumption; SQLA-003 is a schema-side missing domain uniqueness constraint. TY-006 addresses general invalid type states; SQLA-006 is specific to relational attribute representation. Do not report a shared root defect twice. Cross-PR catalog-wide deduplication and executable validation remain outstanding; comparison of DB-001–013 and relevant available sibling PR summaries/patches is not a complete catalog audit.
