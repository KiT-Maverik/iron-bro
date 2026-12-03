# DDIA-007 provenance and edition notes

Source: `signals/designing-data-intensive-applications/DDIA-007.md`; historical ID `DDIA-007`; original evidence basis `literature-derived`.

The original review used the **July 2016 sixth early-release** `Designing Data-Intensive Applications` text, while the currently curated publication seed identifies the final **2017** book. Chapter/page references and any publication caveats are source-level provenance, not verified page references for the final edition. The canonical publication and book-set slugs reference the book work; the exact source annotations are preserved below, outside the published signal's database schema. A reviewer should verify edition-specific claims against the actual cited edition before claiming final-edition page fidelity.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Relying on synchronized clocks; Timestamps for ordering events, printed pp. 282–285](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Cross-node wall-clock skew can make timestamp-based latest-value arbitration discard a causally later write; the original Ch. 5 LWW discussion remains canonical.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Multi-leader replication; Handling write conflicts; Leaderless replication; Detecting concurrent writes, printed pp. 164–166 and 178–184](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
