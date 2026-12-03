# Source context — SQLA-005

Original: `signals/sql-antipatterns/SQLA-005.md` (historical ID `SQLA-005`)

- basis: literature-derived
- categories: ['database', 'reliability']

The information below is source context or literature attribution; it does not create a trusted reporter, infer consent, or assert production evidence.

## Original publication labels

- Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — The need for multi-object transactions, printed pp. 222–223 — https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 8 — Foreign Key Constraints; Ch. 11 — Introduce New Column/Table (PDF pp. 291–294) — https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534
- Bill Karwin, SQL Antipatterns (2010), Ch. 5 — Keyless Entry, pp. 65–72 — https://www.pragprog.com/titles/bksqla/
- Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101 — https://www.pragprog.com/titles/bksqla/

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — The need for multi-object transactions, printed pp. 222–223](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Coordinated multi-object changes may be required to maintain intended reference validity under failures and concurrency.
- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 8 — Foreign Key Constraints; Ch. 11 — Introduce New Column/Table (PDF pp. 291–294)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 5 — Keyless Entry, pp. 65–72](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101](https://www.pragprog.com/titles/bksqla/)
