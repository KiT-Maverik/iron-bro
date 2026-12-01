# Clean Code review signals

Source: Robert C. Martin, *Clean Code: A Handbook of Agile Software Craftsmanship*, first edition (2008), ISBN 978-0-13-235088-4. [Official Pearson edition](https://www.pearson.com/en-us/subject-catalog/p/redirected-product/P200000009044/9780132350884).

This directory contains independently authored, contextual review signals inspired by the book. It does not reproduce the source text or examples. Each new signal follows the [knowledge contract](../KNOWLEDGE-CONTRACT.md), cites the official publication in `supportingPublications`, and identifies the printed page and chapter 17 heuristic (where applicable).

A book heuristic is an investigation lead, not a prohibition. A useful signal needs concrete detection evidence, possible consequences, conditional remediation and realistic exceptions. Check the existing catalog and the Refactoring.Guru work in [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30) before creating any new signal. Enrich an existing signal if it covers the same actionable defect; preserve its ID and attribution.

## Chapter 17 processing batches

| Batch | Source heuristics | Count | Status |
| --- | --- | ---: | --- |
| 1 | C1–C5, E1–E2, F1–F4, G1–G11 | 22 | Reviewed: 10 new, 11 mapped to existing, 1 not promoted |
| 2 | G12–G33 | 22 | Reviewed: 9 new signals from 7 heuristics, 14 mapped to established coverage, 1 not promoted |
| 3 | G34–G36, J1–J3, N1–N7, T1–T9 | 22 | Reviewed: 7 new signals from 10 heuristics, 10 mapped to existing coverage, 2 not promoted |

Batch 2 new documents: **CC-011–CC-018** and **CC-026** (added during source-fidelity review). G26 is deliberately decomposed into three concrete checks (uniqueness assumptions, monetary precision, concurrent updates) instead of publishing a vague generic rule. G32 reuses CC-011; G33 has its own narrow CC-026 for repeated boundary computations, separate from CC-006 for incorrect boundary behavior. G29 is not promoted as an independently actionable syntax/style signal.

Batch 3 new documents: **CC-019–CC-025**. G34 and G35 have distinct functional/architectural signals; J2 is Java-specific; naming guidance is combined where the underlying defect is loss of semantic clarity; T1/T3, T4 and T6 are treated as distinct testing gaps. J1 (preference for wildcard Java imports) and T7 (using failure patterns as a debugging technique) are not promoted as independent defects. Existing signals were enriched for N2, N3, T2, T5, T8 and T9. G36, J3 and N4/N7 are already covered by documents on the still-open Refactoring.Guru branch and must be attributed there after merge.

**All 66 heuristics have now been triaged in three batches, producing 26 new documents.** A follow-up source-fidelity review split G33 from G3, normalized source page citations and confirmed each new document contains all required review sections and the Pearson publication link. Remaining work: reconcile publications in documents owned by PR #30 after it merges; complete executable repository checks and independent content review before marking this PR ready.

## Further extraction beyond Chapter 17

We extract **independent, testable failure modes**, not every preferred programming style. Original printed pages are used for citations; the PDFs may have different physical page offsets.

| Stage | Book content | Decision |
| --- | --- | --- |
| 1 | Chapters 6–8: Objects and Data Structures; Error Handling; Boundaries (pp. 93–120) | **Completed: CC-027–CC-033 (7 new); AR-005, TL-008, TE-010 enriched** |
| 2 | Chapters 9–12: Unit Tests; Classes; Systems; Emergence (pp. 121–176) | **Completed: CC-034–CC-037 (4 new); TE-002/003/020/006, AR-005/009 enriched** |
| 3 | Chapter 13 and Appendix A: Concurrency (pp. 177–192, 317–348) | **Completed: CC-038–CC-044 (7 new); CC-016, TE-019, AR-005 enriched** |
| 4 | Chapters 2–5: Meaningful Names; Functions; Comments; Formatting (pp. 17–92) | **Completed: CC-045–CC-047 (3 new); CC-022, CC-003, CC-019, AR-006, AR-015, DO-001/002/004 enriched** |
| 5 | Chapters 14–16: case studies and remediation/evidence examples | Pending |

### Stage 1 source coverage and deduplication

- **Chapter 6:** Data Abstraction / accessor-only faux encapsulation → overlap with RG-CS-015, RG-CS-020 and relevant existing abstraction signals (PR #30); Data/Object Anti-Symmetry → **CC-028** (the actual operation/variant change axis, not an object-oriented dogma); Law of Demeter / Train Wrecks / Hiding Structure → RG-CS-022 (PR #30); DTOs → legitimate exception rather than a defect by default; Active Record / hybrids → **CC-027**, only when persistence and domain policy have demonstrably conflicting ownership or invariants.
- **Chapter 7:** Exceptions versus Return Codes / Use Unchecked Exceptions → **not** unconditional rules, because typed Result/error-code contracts are legitimate; failure/recovery scope and cleanup → **CC-029** and AR-005 enrichment; caller-relevant classification → **CC-030**; safe diagnostic context → TL-008 enrichment; ordinary special-case branching → RG-RT-022 (PR #30); ambiguous null/error returns → RG-RT-021 (PR #30); internal preconditions/null argument contracts → RG-RT-015 and trusted input validation.
- **Chapter 8:** Third-Party Code / Clean Boundaries → **CC-031** (application coupling to an overly broad vendor interface, not a wrapper mandate); Learning Tests → **CC-032** and TE-010 enrichment (consumer contract checks, not retesting vendor internals); Using Code That Does Not Yet Exist → **CC-033** (a client-owned seam for an unconfirmed provider contract, when requirements justify it).

### Stage 2 source coverage and deduplication

- **Chapter 9 — Unit Tests (pp. 121–134):** F.I.R.S.T. *Self-Validating* → **CC-034** when a check requires manual interpretation instead of an automatic outcome; *Fast / Single Concept per Test / Keeping Tests Clean* → TE-002 and TE-003 enriched; *Independent / Repeatable* → TE-020 enriched; *Timely / test-first* → workflow preference rather than a universal defect, with existing regression-risk signals CC-023 and TE-008 used only for demonstrable gaps. The author explicitly allows **multiple assertions in one cohesive test** (pp. 130–131).
- **Chapter 10 — Classes (pp. 135–152):** SRP, cohesion, change isolation → **AR-005** and **TE-006** enriched. Inappropriate large multi-responsibility classes are already covered by AR-005 and Refactoring.Guru's Divergent Change / Large Class material (PR #30). A class does not become defective simply because it has many methods or because extracting subclasses would be possible. The book observes that a stable class need not be split speculatively (p. 147).
- **Chapter 11 — Systems (pp. 153–170):** *Separate Constructing a System from Using It / Dependency Injection* → **CC-035** for actual runtime-wiring coupling; *Cross-Cutting Concerns* → **CC-036** for inconsistently applied shared policies; *Test Drive System Architecture* → TE-006/AR-009 enrichment; *Optimize Decision Making / Standards Wisely* → AR-009 evidence-driven abstraction and AR-023 framework-budget trade-offs, without demanding AOP or a DI container. Vendor API leakage remains CC-031.
- **Chapter 12 — Emergence (pp. 171–176):** *Runs All the Tests* and incremental refactoring → **CC-037** when a behavior-preserving transformation lacks credible validation; *No Duplication* → RG-CS-014 (PR #30) / AR-015 when there are multiple independent sources of truth; *Expressive* → CC-022 and AR-006; *Minimal Classes and Methods* → AR-009 (avoid gratuitous abstractions). Kent Beck's four design rules are not treated as automatic numeric thresholds.

**Stage 2 newly authored:** CC-034–CC-037 (4). **Enriched:** TE-002, TE-003, TE-020, TE-006, AR-005, AR-009 (6). Preserve existing IDs and attribution. All new documents link to the official Pearson edition with precise chapter/topic/page.

### Stage 3 source coverage and deduplication

- **Chapter 13 (pp. 177–192), Why Concurrency? / Myths and Misconceptions:** The book distinguishes I/O-bound overlap from CPU-bound throughput and identifies overhead and design costs → **CC-044**, only when a performance-relevant concurrency choice lacks fitting workload evidence. No universal recommendation to add threads or always parallelize.
- **Challenges / Concurrency Defense Principles (pp. 180–182):** Lost updates and shared mutable data → **CC-016 enriched** with composite operations and source citation; splitting concurrency policy from domain logic → **AR-005 enriched**. Copying data, worker-local ownership and standard thread-safe primitives are contextual remedies, not mandatory new pattern IDs.
- **Know Your Library / Know Your Execution Models (pp. 182–185):** Atomic primitives and thread-safe collections support **CC-016**; producer–consumer queue bounds and the appendix's unbounded thread-per-request implementation → **CC-039**; readers–writers starvation, unfair priority and unsuccessful retries → **CC-041**.
- **Beware Dependencies Between Synchronized Methods (p. 185); Appendix A pp. 328–333:** Each method being synchronized does **not** make a sequence of two calls atomic. The book compares risky repeated client-side locking, a server-owned atomic operation and adapters for third-party implementations → **CC-016 enriched**, not duplicated.
- **Keep Synchronized Sections Small (p. 185); Appendix A Increasing Throughput (pp. 333–335):** a lock spans unrelated or blocking work → **CC-042**, provided correctness-preserving narrowing is possible and contention is evidenced.
- **Writing Correct Shut-Down Code Is Hard (p. 186):** parent/worker or producer/consumer shutdown leaves a blocked waiter → **CC-040**. Ordinary operation ordering belongs to CC-018; cyclic resource deadlock is different.
- **Deadlock, starvation and livelock (pp. 183–185; Appendix A pp. 335–339):** circular wait while retaining exclusive resources → **CC-038**; runnable participants without progress or fairness → **CC-041**. These have separate fixes; breaking hold-and-wait may itself create livelock.
- **Testing Threaded Code (pp. 186–190); Appendix A Testing Multithreaded Code (pp. 339–342):** missing credible interleaving coverage → **CC-043**, while spurious failures dismissed as one-offs and uncontrolled retries → **TE-019 enriched**. Passing stress tests reduce risk, but cannot prove all schedules safe. Controlled scheduling and portable stress/testing tools are possible *methods*, not required vendors or an insistence on arbitrary thread counts.

**Stage 3 newly authored:** CC-038–CC-044 (7). **Enriched:** CC-016, TE-019, AR-005 (3). Each new signal includes actionable detection, falsification checks, conditional remediation, exceptions and an official book publication with chapter/appendix page citations. Existing IDs and attribution are preserved; no changes to MCP, backend or DB. Do not confuse book-era Java 5 performance claims with current benchmarks.

### Stage 4 source coverage and deduplication

Reviewed **Chapters 2–5** in the uploaded first edition (printed pp. 17–92) and compared each section's actionable concerns with the live Iron Bro catalog and still-open PR #30. Source advice on style is **contextual**, not a mandate.

- **Chapter 2 — Meaningful Names (pp. 17–30):** Intention-revealing, pronounceable/searchable, problem-domain/solution-domain names, misleading similarity, Hungarian type encoding, meaningful context and needless application-wide prefixes → **CC-022 enriched**. Pick one word per concept / Don't Pun → **AR-006 enriched**: consistent terms must also express genuinely consistent semantics. Operations whose names actively misstate behavior → **RG-RT-017** (PR #30), not a new duplicate.
- **Chapter 3 — Functions (pp. 31–52):** Small / do one thing → **AR-005**, with no line count mandate; one abstraction level and stepdown reading → **CC-019 enriched**; output arguments → **CC-003 enriched**; flags/long argument lists → **RG-CS-004 / RG-CS-008** (PR #30); hidden side effects/command-query separation → **RG-RT-018** (PR #30); exception vs error-code preferences → **RG-RT-021 / RG-RT-022** (PR #30), not universal language rules. Error.java Dependency Magnet (pp. 47–48) yields **new CC-046**, only when a shared enum creates demonstrable unrelated-module coupling; typed Result/status contracts can remain valid. Algorithm duplication → **RG-CS-014**, avoid copying publication into still-unmerged PR #30.
- **Chapter 4 — Comments (pp. 53–74):** Comments that restate code, pretend to fix bad naming, mislead, or overburden readers → **DO-001 enriched**, with realistic exceptions for intent, warnings, law/protocol constraints and public API docs. Nonlocal Information / Inobvious Connection → **AR-015** (duplicate volatile facts) and **DO-002** (discoverability of a comment's actual referent) enriched; missing actionable TODO markers and stale TODOs → **DO-004 enriched**; obsolete comment claims and comments compensating for opaque code → **RG-CS-013** (PR #30); commented-out production code → **RG-CS-016** (PR #30); historical metadata → **CC-010**. Good comments are not automatically smells.
- **Chapter 5 — Formatting (pp. 75–92):** Vertical Distance / Conceptual Affinity / Vertical Ordering (pp. 80–84) → **new CC-045** for verified dispersal of related implementation without useful ownership boundary. This differs from **DO-002** (knowledge located away from its consumer), **AR-004** (nonidiomatic repo structure), and **AR-005** (unrelated responsibilities combined). Dummy Scopes (p. 90) → **new CC-047** when an unobtrusive empty statement changes *actual control-flow behavior*, not a blanket ban on empty loops. Vertical openness, indentation, horizontal alignment, line-length examples and Team Rules → **AR-006 enriched**; prefer the established formatter, not subjective line-count or brace-style findings. Chapter examples show one possible Java style, not universal thresholds.

**Stage 4 new signals:** **CC-045–CC-047** (3). **Enriched:** CC-022, CC-003, CC-019, AR-006, AR-015, DO-001, DO-002, DO-004 (8). Preserve original IDs and author attribution; source references use the official Pearson publication with precise chapter/topic and printed page. The legacy `DO-002` category list was aligned with the current allowed taxonomy when adding the publication; its underlying human attribution and original signal remain unchanged.

The Refactoring.Guru documents named above are currently owned by **open PR #30**. Add this book as an additional supporting publication after its integration; do not copy those draft documents into PR #31.

All new signals cite the book via the official Pearson publication and include an exact chapter/topic and printed page reference. For signals owned by open [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30), add book publication citations after integration; do not copy those draft documents into this PR.

The [PR #31 description](https://github.com/KiT-Maverik/iron-bro/pull/31) records the exact batch mappings and follow-ups; it is the progress tracker. Source links for documents owned by the still-open PR #30 must be added after those documents become available on the target branch. No runtime schema or database change is required.
