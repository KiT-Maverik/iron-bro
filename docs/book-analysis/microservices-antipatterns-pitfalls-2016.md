# Microservices AntiPatterns and Pitfalls (2016) — sequential Iron Bro analysis

## Publication and source
- Mark Richards, *Microservices AntiPatterns and Pitfalls*, O'Reilly Media, first edition, July 2016. PDF colophon ISBN: **978-1-491-96331-9**.
- Primary source: **user-provided PDF** (67 PDF pages; 10 numbered chapters on printed pages 1–54). No copyrighted chapter text or diagrams are reproduced here.
- Author-hosted same-title PDF: https://www.developertoarchitect.com/downloads/microservices-pitfalls.pdf
- Publisher catalog: https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/
- The catalog URL identifies the online digital book; bibliographic details above follow the user's PDF's 2016 first-edition colophon.

## Method and review boundaries
One draft PR for all ten chapters, based on **master**, which contains the actively maintained `signals` knowledge contract. Study consecutive five-chapter batches; after each committed batch report and wait for the user's `go`. Evaluate code- and repository-observable engineering decisions, rather than classifying any technology or technique as intrinsically defective. Compare semantic roots with the existing catalog, enrich when appropriate, add exact section references in structured `supportingPublications`, and track outcomes including rejected hypotheses. Absence of operational measurements is an evidence gap, not proof of poor performance.

## Complete table of contents and status
| Chapter | Exact chapter title | Status | Book-grounded outcome |
| --- | --- | --- | --- |
| 1 | Data-Driven Migration AntiPattern | **Analyzed — batch 1** | New MAP-AR-001 |
| 2 | The Timeout AntiPattern | **Analyzed — batch 1** | BE-001, REL-003 and REL-007: Supporting Publications only |
| 3 | The “I Was Taught to Share” AntiPattern | **Analyzed — batch 1** | AR-035 enriched; Supporting Publications added |
| 4 | Reach-in Reporting AntiPattern | **Analyzed — batch 1** | New MAP-AR-002 and MAP-AR-003 |
| 5 | Grains of Sand Pitfall | **Analyzed — batch 1** | AR-032 and AR-030 enriched; Supporting Publications added |
| 6 | Developer Without a Cause Pitfall | Not started — batch 2 | — |
| 7 | Jump on the Bandwagon Pitfall | Not started — batch 2 | — |
| 8 | The Static Contract Pitfall | Not started — batch 2 | — |
| 9 | Are We There Yet Pitfall | Not started — batch 2 | — |
| 10 | Give It a Rest Pitfall | Not started — batch 2 | — |

## Batch 1 — Chapters 1–5 (complete)

**Outcome:** **3 genuinely new signals; 3 existing signals substantively enriched; 3 existing signals given Supporting Publications only; 10 rejected/consolidated interpretations.** All first-five chapters and their named subsections in the table of contents were inspected.

### New signals
| Signal | Diagnostic mechanism | Source reference |
| --- | --- | --- |
| MAP-AR-001 — Premature Coupling of Service Extraction and Data Migration | Data is repeatedly migrated because tentative extracted service boundaries were treated as stable prematurely | Ch. 1, `Too Many Data Migrations`; `Functionality First, Data Last` (printed pp. 1–6; Figures 1-2, 1-3) |
| MAP-AR-002 — Reporting Bypasses Service Data Ownership | Reporting queries private cross-service operational tables and depends on internal schemas | Ch. 4, `Issues with Microservices Reporting` (pp. 19–22; Figures 4-1, 4-3) |
| MAP-AR-003 — Large Reports Require Synchronous Fan-Out to Operational Services | Large analytical queries repeatedly fetch and aggregate across live service APIs instead of a proportional read model | Ch. 4, `Issues with Microservices Reporting`; `Asynchronous Event Pushing` (pp. 19–24; Figures 4-2, 4-4, 4-5) |

MAP-AR-002 is distinct from MAP-AR-003: private-schema reach-in is an **ownership/contract** failure; oversized live-report fan-out is a **data-volume/latency/availability** issue even when service APIs respect ownership. Do not report both for the same root cause without distinct evidence.

### Existing canonical signals substantively enriched
| Existing signal | Source | Actual addition |
| --- | --- | --- |
| AR-035 — Localized Change Forces Replacement of Unrelated Deployment Units | Ch. 3, `Too Many Dependencies`; `Techniques for Sharing Code` (pp. 13–18) | Added microservice shared-source/library version-change checks, consumer-controlled upgrade boundaries, and consolidation-versus-replication trade-offs |
| AR-032 — Microservice Granularity Forces Chatty Request Orchestration | Ch. 5, `Analyzing Service Scope and Function`; `Analyzing Service Choreography` (pp. 25–32) | Added service-operation cohesion, service-as-class warning, serial vs parallel call investigation, performance and deployability trade-off |
| AR-030 — Atomic Business Operation Split Across Independent Event Processors | Ch. 5, `Analyzing Database Transactions` (pp. 28–29) | Added repeated cross-service strict-invariant requirements as a boundary diagnostic, with qualified consistency/compensation alternatives |

### Existing signals: Supporting Publications added, no substantive rewrite
| Existing signal | Source | Why no new signal |
| --- | --- | --- |
| BE-001 — Non-Idempotent Side Effect Under Retry | Ch. 2, `Using Timeout Values` (pp. 7–9) | Stock-trade success followed by timed-out acknowledgement is an ambiguous post-commit outcome already covered by retry idempotency |
| REL-003 — Health Check Passes While Critical Service Path Is Broken | Ch. 2, `Using the Circuit Breaker Pattern` (pp. 9–11) | Heartbeat versus synthetic/real transaction responsiveness is already a readiness/functional-health distinction |
| REL-007 — Repeated Calls Continue Into a Persistently Failing Dependency | Ch. 2, `Using Timeout Values`; `Using the Circuit Breaker Pattern` (pp. 7–11) | Per-call timeouts alone do not contain repeated demand during a known outage; existing canonical signal covers it |

### Chapter-by-chapter section disposition and figures
| Chapter/section | Decision | Evidence and contextual judgment |
| --- | --- | --- |
| Ch. 1 introductory service/data bounded-context discussion | MAP-AR-001 | The problem is repeated risky migrations while boundaries evolve; early separation is valid when boundaries or isolation needs are stable |
| Ch. 1 `Too Many Data Migrations` | MAP-AR-001 | Figure 1-2 shows split/consolidation causing a **second data migration** |
| Ch. 1 `Functionality First, Data Last` | MAP-AR-001 | Figure 1-3 shows staged service extraction while data remains temporarily shared; source explicitly acknowledges coupling and schema-release coordination as the trade-off |
| Ch. 2 `Using Timeout Values` | BE-001; REL-007 | Lost post-commit confirmation can cause duplicate side effects; long timeouts delay feedback; do not mistake this for a categorical ban on deadlines |
| Ch. 2 `Using the Circuit Breaker Pattern` | REL-007; REL-003 | Figure 2-3 illustrates fail-fast during sustained outages; heartbeat alone tests liveness, while synthetic/real transactions test responsiveness |
| Ch. 3 `Too Many Dependencies` | AR-035 | Too many shared custom modules undermine independent testing/releases when changes force coordinated updates; shared code alone not prohibited |
| Ch. 3 `Techniques for Sharing Code` | AR-035 | Figure 3-3 contrasts shared projects, versioned libraries, duplication and consolidation; no universal choice is correct for all modules |
| Ch. 4 `Issues with Microservices Reporting` | MAP-AR-002; MAP-AR-003 | Figures 4-1, 4-2, 4-3 contrast private database pull, HTTP pull and batch export across ownership/freshness/volume axes |
| Ch. 4 `Asynchronous Event Pushing` | MAP-AR-002; MAP-AR-003 | Figure 4-4 describes reporting-owned storage fed by published events. Modern CDC, managed exports and batch are alternatives when contracts and freshness are explicit |
| Ch. 5 `Analyzing Service Scope and Function` | AR-032 | Service scope/cohesion, not count of implementation classes, should guide diagnosis; small services are not inherently wrong |
| Ch. 5 `Analyzing Database Transactions` | AR-030 | Repeated strict cross-service invariant requirements may expose too-fine ownership; not every workflow needs global ACID |
| Ch. 5 `Analyzing Service Choreography` | AR-032 | Figure 5-4 contrasts overfragmentation with consolidation; parallelism and deliberate coordination are valid alternatives |

### Rejected or consolidated interpretations (10)
1. **“Always migrate data last.”** The source itself recognizes temporary shared-schema coupling; where the boundary is stable or isolation is required, that prescription is unsafe. MAP-AR-001 is evidence-based instead.
2. **“Any service timeout is an antipattern.”** Bounded deadlines remain necessary; the real risks are ambiguous writes and sustained outage amplification (BE-001, REL-007).
3. **“Every remote call needs an application circuit breaker.”** Managed intermediaries, bounded concurrency, resilience policies and low-cost calls may already solve the problem (REL-007).
4. **“A heartbeat must test a full transaction.”** Lightweight liveness is legitimate when appropriate readiness/functional monitoring exists (REL-003).
5. **“Shared code is inherently bad for microservices.”** Stable reusable security/utilities, controlled versioned packages and intentional replication can each be appropriate; only consequential release coupling belongs in AR-035.
6. **“All DRY violation is preferable to sharing.”** Widely duplicated volatile/security-critical modules can be riskier than versioned reuse; no blanket replication signal.
7. **“Every reporting database pull is unacceptable.”** Contract-governed datasets and sanctioned read replicas can be appropriate; MAP-AR-002 requires private schema coupling.
8. **“Event push is always better than batch.”** Explicit SLA, acceptable staleness, data volume, delivery semantics and operational cost control the choice; MAP-AR-003 targets demonstrably disproportionate live fan-out.
9. **“A microservice should contain one implementation class.”** The source argues the opposite; class count or service count is not a diagnostic threshold; AR-032 addresses misplaced boundaries.
10. **“All distributed transactions are invalid, or every business operation requires ACID.”** Strict invariants and acceptable eventual-consistency paths vary; AR-030 requires proof of the actual required invariant and failure exposure.

### Overlap and review scope
- Checked the current master catalog in architecture, backend, reliability, performance, dependencies, database and API for relevant near-neighbors, plus canonical authoring/schema guidance. Existing AR-032/030/035, BE-001 and REL-003/007 are reused instead of being duplicated.
- AR-018 covers package private-import boundaries, not reporting access to other services' operational schemas. PERF-003 covers per-item N+1 remote API calls, not heavyweight analytical report materialization. DB-008/009 cover online schema changes and backfill cutover, not **premature repeated service-owned data migrations**.
- Other book PRs may merge concurrently. Re-check semantic overlap and IDs against the then-current base before final merge.
- Modern safeguards may be implemented by gateways, service meshes, SDKs, managed CDC or queues: inspect effective behavior rather than requiring historical 2016 APIs. Neither broker delivery nor a single transaction guarantees end-to-end exactly-once processing.
- Some required business constraints and traffic data are not visible in the repository; these signals require an explicit evidence gap rather than unsupported assertions.

### Batch 1 verification
- Three new `MAP-AR-*` signal files; six existing signal records updated; this analysis document updated: **10 changed files** relative to `master`.
- All new files include canonical ID/name/summary, allowed category strings, `source: ai`, `basis: literature-derived`, `reporter: null`, structured `supportingPublications`, and Problem/Consequences/Detection/Remediation/Exceptions headings.
- All six existing signal files include the book as a structured Supporting Publication and as a readable body reference; chapter-level citations match this audit.
- Verified PR #66's changed-file list and remote unified diff: exactly **10 files** (3 new signals, 6 existing signal edits and this audit). Fetched all nine signal files from the PR head: all have the required six metadata keys, all five diagnostic sections, and structured plus readable book references; new signals also have explicit `reporter: null`.
- This is a content/documentation PR. A full monorepo build or automated test suite has **not** been run; no green CI result is asserted. The remaining book chapters and final overlap review are pending.

## Batch 2 — chapters 6–10
Not started. Next: `Developer Without a Cause Pitfall`, `Jump on the Bandwagon Pitfall`, `The Static Contract Pitfall`, `Are We There Yet Pitfall`, `Give It a Rest Pitfall`. Analyze all five in the **same PR**, then update this audit and commit before reporting.

## Final review
Pending analysis of chapters 6–10. Verify every chapter, no silent gaps, attribution for all surviving findings, semantic uniqueness, valid metadata, actionable checks/remediation, exceptions, link accuracy and applicable repository checks. Keep PR **Draft** and do not merge without explicit user approval.
