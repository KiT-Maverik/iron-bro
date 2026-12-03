# DDIA-009 provenance and edition notes

Source: `signals/designing-data-intensive-applications/DDIA-009.md`; historical ID `DDIA-009`; original evidence basis `literature-derived`.

The original review used the **July 2016 sixth early-release** `Designing Data-Intensive Applications` text, while the currently curated publication seed identifies the final **2017** book. Chapter/page references and any publication caveats are source-level provenance, not verified page references for the final edition. The canonical publication and book-set slugs reference the book work; the exact source annotations are preserved below, outside the published signal's database schema. A reviewer should verify edition-specific claims against the actual cited edition before claiming final-edition page fidelity.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Knowledge, Truth and Lies; The leader and the lock; Fencing tokens, printed pp. 291–295; Ch. 9 — Relying on linearizability; Locking and leader election, printed pp. 320–321](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Stale lease owners after pauses can continue writing unless a newer authority is enforced at the resource, and election must rely on effective coordination.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Leaders and Followers; Leader failure: failover, printed pp. 150–152](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
