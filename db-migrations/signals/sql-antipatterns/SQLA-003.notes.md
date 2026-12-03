# Source context — SQLA-003

Original: `signals/sql-antipatterns/SQLA-003.md` (historical ID `SQLA-003`)

- basis: literature-derived
- categories: ['database', 'reliability']

The information below is source context or literature attribution; it does not create a trusted reporter, infer consent, or assert production evidence.

## Original publication labels

- Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322 — https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 6 — Introduce Surrogate Key (PDF pp. 112–115) — https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534
- Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 54–64 — https://www.pragprog.com/titles/bksqla/
- Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296 — https://www.pragprog.com/titles/bksqla/

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Concurrent attempts to reserve the same domain identifier need effective uniqueness enforcement, not a preceding read-only availability check.
- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 6 — Introduce Surrogate Key (PDF pp. 112–115)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 54–64](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296](https://www.pragprog.com/titles/bksqla/)
