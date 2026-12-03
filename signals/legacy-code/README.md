# Working Effectively with Legacy Code — source-derived signals

**Source:** Michael C. Feathers, _Working Effectively with Legacy Code_, first edition, Prentice Hall PTR / Pearson, first printed September 2004 (© 2005), ISBN-13 9780131177055.

Publisher: https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984/9780131177055

This folder contains **diagnostic signals, not prescriptive refactoring recipes**. A signal requires investigation, evidence of meaningful risk, a false-positive boundary and context-sensitive remediation. The 2004 book is a supporting publication; its tools, runtimes and numerical heuristics are not treated as universal modern requirements.

## Signals from chapters 1–25

- LC-001: observable effects cannot be inspected without unrelated live infrastructure (_sensing_).
- LC-002: unrelated infrastructure blocks focused execution (_separation_).
- LC-003: link/classpath/preprocessor substitution is opaque or unverified.
- LC-004: compile-time variants proliferate without appropriate verification.
- LC-005: implementation-level dependency fan-out forces unnecessary consumer recompilation.
- LC-006: externally mutable aliases violate a component's intended ownership and state assumptions.
- LC-007: a disputed characterization baseline is mistaken for an authoritative behavior specification.

Related existing catalog entries enriched or source-attributed: `TE-002`, `TE-004`, `TE-006`, `TE-020`, `CI-001`, `CI-004`, `AR-005`, `AR-017`, `TE-021`, `AR-003`, `AR-004`, `AR-006`, `AR-015`, and publication-only `AR-012`. CA-001 (originating in PR #38 and now present on PR #31's branch) (overwide consumer interfaces, Chapter 20); add this publication after integration. The open Clean Code PR #31 independently owns `CC-023` and `CC-037` (regression protection and behavior-preserving refactoring); record a cross-PR citation follow-up rather than copying those draft files.

**Chapter 21–25 outcome:** 0 new IDs; existing signal descriptions were enriched where the book provides distinguishing evidence, detection and false-positive boundaries. Chapter 25 is a collection of dependency-breaking techniques, not a set of automatic defect rules.

See [analysis tracker](ANALYSIS.md) for chapter-by-chapter coverage and deduplication decisions. The appendix and final validation remain outstanding.
