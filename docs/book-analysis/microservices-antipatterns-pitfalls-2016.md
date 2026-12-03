# Microservices AntiPatterns and Pitfalls (2016) — sequential Iron Bro analysis

## Publication and source

- Mark Richards, _Microservices AntiPatterns and Pitfalls_, O'Reilly Media, first edition, July 2016. PDF colophon ISBN: **978-1-491-96331-9**.
- Primary source: **user-provided PDF** (67 PDF pages; 10 numbered chapters on printed pages 1–54). No copyrighted chapter text or diagrams are reproduced here.
- Author-hosted same-title PDF: https://www.developertoarchitect.com/downloads/microservices-pitfalls.pdf
- Publisher catalog: https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/
- The catalog URL identifies the online digital book; bibliographic details above follow the user's PDF's 2016 first-edition colophon.

## Method and review boundaries

One draft PR for all ten chapters, based on **master**, which contains the actively maintained `signals` knowledge contract. Study consecutive five-chapter batches; after each committed batch report and wait for the user's `go`. Evaluate code- and repository-observable engineering decisions, rather than classifying any technology or technique as intrinsically defective. Compare semantic roots with the existing catalog, enrich when appropriate, add exact section references in structured `supportingPublications`, and track outcomes including rejected hypotheses. Absence of operational measurements is an evidence gap, not proof of poor performance.

## Complete table of contents and status

| Chapter | Exact chapter title                     | Status                 | Book-grounded outcome                                                            |
| ------- | --------------------------------------- | ---------------------- | -------------------------------------------------------------------------------- |
| 1       | Data-Driven Migration AntiPattern       | **Analyzed — batch 1** | New MAP-AR-001                                                                   |
| 2       | The Timeout AntiPattern                 | **Analyzed — batch 1** | BE-001, REL-003 and REL-007: Supporting Publications only                        |
| 3       | The “I Was Taught to Share” AntiPattern | **Analyzed — batch 1** | AR-035 enriched; Supporting Publications added                                   |
| 4       | Reach-in Reporting AntiPattern          | **Analyzed — batch 1** | New MAP-AR-002 and MAP-AR-003                                                    |
| 5       | Grains of Sand Pitfall                  | **Analyzed — batch 1** | AR-032 and AR-030 enriched; Supporting Publications added                        |
| 6       | Developer Without a Cause Pitfall       | **Analyzed — batch 2** | New MAP-AR-004; AR-032 enriched                                                  |
| 7       | Jump on the Bandwagon Pitfall           | **Analyzed — batch 2** | MAP-AR-004 (shared source with Ch. 6); no standalone technology-fashion judgment |
| 8       | The Static Contract Pitfall             | **Analyzed — batch 2** | New MAP-API-001; API-010 enriched; BE-013 Supporting Publications only           |
| 9       | Are We There Yet Pitfall                | **Analyzed — batch 2** | AR-032 enriched; no duplicate generic latency signal                             |
| 10      | Give It a Rest Pitfall                  | **Analyzed — batch 2** | New MAP-AR-005; AR-030 enriched                                                  |

## Batch 1 — Chapters 1–5 (complete)

**Outcome:** **3 genuinely new signals; 3 existing signals substantively enriched; 3 existing signals given Supporting Publications only; 10 rejected/consolidated interpretations.** All first-five chapters and their named subsections in the table of contents were inspected.

### New signals

| Signal                                                                         | Diagnostic mechanism                                                                                                  | Source reference                                                                                              |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| MAP-AR-001 — Premature Coupling of Service Extraction and Data Migration       | Data is repeatedly migrated because tentative extracted service boundaries were treated as stable prematurely         | Ch. 1, `Too Many Data Migrations`; `Functionality First, Data Last` (printed pp. 1–6; Figures 1-2, 1-3)       |
| MAP-AR-002 — Reporting Bypasses Service Data Ownership                         | Reporting queries private cross-service operational tables and depends on internal schemas                            | Ch. 4, `Issues with Microservices Reporting` (pp. 19–22; Figures 4-1, 4-3)                                    |
| MAP-AR-003 — Large Reports Require Synchronous Fan-Out to Operational Services | Large analytical queries repeatedly fetch and aggregate across live service APIs instead of a proportional read model | Ch. 4, `Issues with Microservices Reporting`; `Asynchronous Event Pushing` (pp. 19–24; Figures 4-2, 4-4, 4-5) |

MAP-AR-002 is distinct from MAP-AR-003: private-schema reach-in is an **ownership/contract** failure; oversized live-report fan-out is a **data-volume/latency/availability** issue even when service APIs respect ownership. Do not report both for the same root cause without distinct evidence.

### Existing canonical signals substantively enriched

| Existing signal                                                              | Source                                                                                      | Actual addition                                                                                                                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AR-035 — Localized Change Forces Replacement of Unrelated Deployment Units   | Ch. 3, `Too Many Dependencies`; `Techniques for Sharing Code` (pp. 13–18)                   | Added microservice shared-source/library version-change checks, consumer-controlled upgrade boundaries, and consolidation-versus-replication trade-offs |
| AR-032 — Microservice Granularity Forces Chatty Request Orchestration        | Ch. 5, `Analyzing Service Scope and Function`; `Analyzing Service Choreography` (pp. 25–32) | Added service-operation cohesion, service-as-class warning, serial vs parallel call investigation, performance and deployability trade-off              |
| AR-030 — Atomic Business Operation Split Across Independent Event Processors | Ch. 5, `Analyzing Database Transactions` (pp. 28–29)                                        | Added repeated cross-service strict-invariant requirements as a boundary diagnostic, with qualified consistency/compensation alternatives               |

### Existing signals: Supporting Publications added, no substantive rewrite

| Existing signal                                                          | Source                                                                        | Why no new signal                                                                                                                  |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| BE-001 — Non-Idempotent Side Effect Under Retry                          | Ch. 2, `Using Timeout Values` (pp. 7–9)                                       | Stock-trade success followed by timed-out acknowledgement is an ambiguous post-commit outcome already covered by retry idempotency |
| REL-003 — Health Check Passes While Critical Service Path Is Broken      | Ch. 2, `Using the Circuit Breaker Pattern` (pp. 9–11)                         | Heartbeat versus synthetic/real transaction responsiveness is already a readiness/functional-health distinction                    |
| REL-007 — Repeated Calls Continue Into a Persistently Failing Dependency | Ch. 2, `Using Timeout Values`; `Using the Circuit Breaker Pattern` (pp. 7–11) | Per-call timeouts alone do not contain repeated demand during a known outage; existing canonical signal covers it                  |

### Chapter-by-chapter section disposition and figures

| Chapter/section                                            | Decision               | Evidence and contextual judgment                                                                                                                                           |
| ---------------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 1 introductory service/data bounded-context discussion | MAP-AR-001             | The problem is repeated risky migrations while boundaries evolve; early separation is valid when boundaries or isolation needs are stable                                  |
| Ch. 1 `Too Many Data Migrations`                           | MAP-AR-001             | Figure 1-2 shows split/consolidation causing a **second data migration**                                                                                                   |
| Ch. 1 `Functionality First, Data Last`                     | MAP-AR-001             | Figure 1-3 shows staged service extraction while data remains temporarily shared; source explicitly acknowledges coupling and schema-release coordination as the trade-off |
| Ch. 2 `Using Timeout Values`                               | BE-001; REL-007        | Lost post-commit confirmation can cause duplicate side effects; long timeouts delay feedback; do not mistake this for a categorical ban on deadlines                       |
| Ch. 2 `Using the Circuit Breaker Pattern`                  | REL-007; REL-003       | Figure 2-3 illustrates fail-fast during sustained outages; heartbeat alone tests liveness, while synthetic/real transactions test responsiveness                           |
| Ch. 3 `Too Many Dependencies`                              | AR-035                 | Too many shared custom modules undermine independent testing/releases when changes force coordinated updates; shared code alone not prohibited                             |
| Ch. 3 `Techniques for Sharing Code`                        | AR-035                 | Figure 3-3 contrasts shared projects, versioned libraries, duplication and consolidation; no universal choice is correct for all modules                                   |
| Ch. 4 `Issues with Microservices Reporting`                | MAP-AR-002; MAP-AR-003 | Figures 4-1, 4-2, 4-3 contrast private database pull, HTTP pull and batch export across ownership/freshness/volume axes                                                    |
| Ch. 4 `Asynchronous Event Pushing`                         | MAP-AR-002; MAP-AR-003 | Figure 4-4 describes reporting-owned storage fed by published events. Modern CDC, managed exports and batch are alternatives when contracts and freshness are explicit     |
| Ch. 5 `Analyzing Service Scope and Function`               | AR-032                 | Service scope/cohesion, not count of implementation classes, should guide diagnosis; small services are not inherently wrong                                               |
| Ch. 5 `Analyzing Database Transactions`                    | AR-030                 | Repeated strict cross-service invariant requirements may expose too-fine ownership; not every workflow needs global ACID                                                   |
| Ch. 5 `Analyzing Service Choreography`                     | AR-032                 | Figure 5-4 contrasts overfragmentation with consolidation; parallelism and deliberate coordination are valid alternatives                                                  |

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
- This was the **batch-1 checkpoint**. A full monorepo build or automated test suite was **not** run at that point; the remaining chapters were addressed in batch 2 below.

## Batch 2 — chapters 6–10 (complete)

**Outcome:** **3 new signals; 3 existing signals substantively enriched; 1 existing signal given Supporting Publications only; 11 rejected/consolidated interpretations.** All five chapters and every named section were examined in the user-provided 2016 first-edition PDF (printed pages **33–54**).

### New signals

| ID                                                                                      | Diagnostic mechanism                                                                                                                                                                                             | Source                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MAP-AR-004 — Distributed Service Boundaries Without a Demonstrable Independence Benefit | Independently hosted services impose consequential distribution/deployment overhead while observed release/scaling/ownership boundaries remain operationally coupled and provide no demonstrable offsetting need | Ch. 6, `Making the Wrong Decisions`; `Understanding Business Drivers` (pp. 33–36); Ch. 7, `Advantages and Disadvantages`, `Matching Business Needs`, `Other Architecture Patterns` (pp. 37–41); Figures 6-1–6-3 |
| MAP-API-001 — Unknown Contract Versions Silently Routed to an Incompatible Schema       | Unsupported or missing version identifiers silently choose a different parser and contract without an explicit compatibility agreement                                                                           | Ch. 8, `Changing a Contract`, `Header Versioning`, `Schema Versioning` (pp. 43–48); Figures 8-1–8-2                                                                                                             |
| MAP-AR-005 — Independent Event Consumers Hard-Wired into Synchronous Service Fan-Out    | A producer explicitly enumerates optional notification subscribers and waits for remote calls instead of decoupling a domain-event publication contract                                                          | Ch. 10, `Asynchronous Requests`, `Broadcast Capabilities` (pp. 52–53); Figures 10-1–10-2                                                                                                                        |

### Existing signals substantively enriched

| ID                                                                           | Source                                                                                                                                                 | Addition                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AR-032 — Microservice Granularity Forces Chatty Request Orchestration        | Ch. 6, `Making the Wrong Decisions` and `Understanding Business Drivers` (pp. 33–36); Ch. 9, `Measuring Latency` and `Comparing Protocols` (pp. 49–50) | Verify business-driven priority among deployability/reliability/latency before modifying boundaries; measure serial/parallel remote-call critical path, p95/p99 tail latency under representative load instead of assuming a fixed RTT or faster protocol |
| AR-030 — Atomic Business Operation Split Across Independent Event Processors | Ch. 10, `Transacted Requests` (p. 54; Fig. 10-3)                                                                                                       | Distinguish atomic **message publication** across queues from atomic **downstream business side effects**; verify after consumer crashes/redelivery, and choose appropriate consistency/compensation boundaries                                           |
| API-010 — Backward-Incompatible API Change Without Consumer Transition       | Ch. 8, `Changing a Contract`, `Header Versioning`, `Schema Versioning` (pp. 43–48)                                                                     | Added real version-negotiation choices, overlapping supported consumers and version-specific validation; clarified that compatible additive schema evolution need not always introduce an explicit new version                                            |

### Supporting Publications only

| ID                                                                   | Source                                                         | Deduplication                                                                                                                                                                          |
| -------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BE-013 — Breaking Event Schema Change Without Consumer Compatibility | Ch. 8, `Header Versioning` and `Schema Versioning` (pp. 45–48) | Versioned messaging payloads and headers are explicitly discussed, but the existing consumer-compatibility signal already provides sufficient actionable investigation and remediation |

### Full chapter/section outcomes

| Chapter and section                      | Decision                        | Reasoning                                                                                                                                                                                                                                                                                      |
| ---------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 6 — `Making the Wrong Decisions`     | MAP-AR-004; AR-032              | Figures 6-1 and 6-2 show opposite service-boundary choices with opposing deployment, reliability, and performance trade-offs. Distribution without a verified independence benefit can be a code-visible design concern; no fixed service granularity is universally correct.                  |
| Ch. 6 — `Understanding Business Drivers` | MAP-AR-004; AR-032              | Figure 6-3 emphasizes architecture goals. Missing meeting notes or architectural rationale alone is **not** a signal; require inspectable release/ownership/topology evidence and credible costs.                                                                                              |
| Ch. 7 — `Advantages and Disadvantages`   | MAP-AR-004                      | Independent deployments, smaller tests and selective scaling must be weighed against network calls, release automation and operational load. A monolith or service-based alternative may better meet concrete requirements.                                                                    |
| Ch. 7 — `Matching Business Needs`        | MAP-AR-004                      | A technology trend or resume objective is not inferable from a repository. Judge actual consequences and architecture fitness only when constraints are available; request missing constraints.                                                                                                |
| Ch. 7 — `Other Architecture Patterns`    | MAP-AR-004                      | Valid alternatives include layered, service-based and event-driven arrangements; selection is a trade-off, not an automatic recommendation to dismantle microservices.                                                                                                                         |
| Ch. 8 — `Changing a Contract`            | API-010; MAP-API-001            | The CUSIP→SEDOL field change breaks old consumers if one contract is replaced; version coexistence or a compatible transition avoids coordinated deployment.                                                                                                                                   |
| Ch. 8 — `Header Versioning`              | API-010; MAP-API-001; BE-013    | Version negotiation in media-type or messaging headers requires explicit routing and rejection/compatibility semantics. The author warns against silently selecting a default when a version cannot be found; an intentionally documented backward-compatible default may still be legitimate. |
| Ch. 8 — `Schema Versioning`              | API-010; MAP-API-001; BE-013    | Payload versioning is protocol-agnostic but may require per-version field validation. The PDF's illustration shows **string values for fields declared numeric/integer**; treat the example as conceptual rather than a known-valid serialized payload.                                        |
| Ch. 9 — `Measuring Latency`              | AR-032                          | The text explicitly calls for average and 95/99/99.5th-percentile RTTs in realistic environments. Chattiness already has canonical AR-032; do not create a duplicate 'missing latency benchmark' signal with no demonstrated harmful call topology.                                            |
| Ch. 9 — `Comparing Protocols`            | AR-032                          | Figure 9-1 is hypothetical. It does **not** establish that AMQP, REST or any other protocol is faster for a particular codebase or workload. Benchmark only where communication performance is consequential.                                                                                  |
| Ch. 10 — `Asynchronous Requests`         | MAP-AR-005; AR-030 context only | Asynchronous delivery can decouple notifications from request latency. The author's strong broker-delivery claims need modern qualification: acknowledgement, durability and end-to-end processing are separate concerns.                                                                      |
| Ch. 10 — `Broadcast Capabilities`        | MAP-AR-005                      | Figure 10-2 shows producer-independent pub/sub recipients. A fixed synchronous list of independent subscribers is the inspectable adverse design, not HTTP as a transport.                                                                                                                     |
| Ch. 10 — `Transacted Requests`           | AR-030                          | Figure 10-3 shows an atomic commit of several queued **messages**, not a global transaction across later recipient databases and external effects; no duplicate standalone distributed-transaction signal.                                                                                     |

### Rejected or consolidated interpretations (11)

1. **No written business drivers means the architecture is defective.** A documentation absence is not proof of harmful distribution. Require concrete code, deployment and economic evidence for MAP-AR-004.
2. **All microservice architectures are overengineering.** Security isolation, independently scaled load, team ownership and regulatory boundaries may justify distribution.
3. **A fixed number of services, hops or teams determines correct granularity.** No such threshold is supported; AR-032 examines real call and change patterns.
4. **Every API must expose an explicit numeric version from day one.** Additive compatible evolution can avoid a new version; API-010/MAP-API-001 cover actual compatibility and dispatch risks.
5. **Header versioning is always superior to schema versioning (or the reverse).** Neither form is universally superior. The chosen protocol and validation contracts matter.
6. **Every missing version discriminator must be rejected.** A formally documented, compatible default may be a supported legacy behavior; MAP-API-001 requires unsafe or undocumented dispatch.
7. **The hypothetical Figure 9-1 proves AMQP is twice as fast as REST.** The book labels the comparison hypothetical; actual protocol latency is workload and environment dependent.
8. **A performance benchmark missing from source control proves latency harm.** Monitoring can live outside the repository; first locate a consequential and unsafely assumed call topology.
9. **REST must be replaced with messaging.** Synchronous interactions, HTTP webhooks and managed message services all have legitimate roles; MAP-AR-005 is about unwanted subscriber coupling.
10. **A broker provides unqualified end-to-end guaranteed/exactly-once business processing.** Durable publication and downstream processing are separate. AR-030/AR-029 already cover the relevant consistency/failure questions.
11. **A transactional queue commit guarantees atomic updates in multiple independently committing services.** The transaction scope shown in Figure 10-3 is the _message enqueue/release_; downstream writes need their own explicit consistency design (AR-030).

### Cross-catalog deduplication

- Reused AR-032/AR-030 for service choreography, tail-latency evidence and transactional invariants. Existing PERF-003 concerns N+1 network calls by an item-collection consumer; chapter 9 does not describe that particular mechanism, so it was not given a merely superficial publication citation.
- API-010 owns unplanned breaking changes and supported consumer transitions; MAP-API-001 is specifically about wrong _version dispatch/validation_ even when multiple versions otherwise exist. BE-013 already handles event producer/consumer compatibility.
- AR-029 covers failures **within** an existing asynchronous messaging design. MAP-AR-005 instead inspects **why independent subscribers are bound to the producer's synchronous notification list**. AR-032 continues to cover genuinely required synchronous business choreography.
- AR-035 covers disproportionate release coupling in independently replaceable units; MAP-AR-004 requires a broader evidenced **distributed topology without proportionate benefit**, not simply a library dependency.
- No signal is added for the historically specific JMS/MSMQ/Akka/AMQP preferences, or for architecture/style opinions without actionable repository evidence.

## Whole-book coverage summary (chapters 1–10)

| Metric                                                |                                Distinct result |
| ----------------------------------------------------- | ---------------------------------------------: |
| Numbered chapters inspected                           |                                    **10 / 10** |
| Newly created signals                                 |          **6**: MAP-AR-001–005 and MAP-API-001 |
| Existing signals substantively enriched at least once |  **4 unique**: AR-030, AR-032, AR-035, API-010 |
| Existing signals with Supporting Publications only    | **4 unique**: BE-001, BE-013, REL-003, REL-007 |
| Rejected/consolidated interpretations documented      |               **21 groups** across two batches |
| Total distinct signal records touched                 |                                         **14** |

**Iteration accounting:** batch 1: 3 new, 3 enriched, 3 publication-only. Batch 2: 3 new, 3 enriched, 1 publication-only. AR-030 and AR-032 were enriched in **both** batches and count once as distinct records. Therefore 6 new + 4 distinct enriched + 4 publication-only = 14 distinct signal records, plus this audit.

## Final review and limitations

- All 10 numbered chapters and every named subsection from the PDF's full table of contents have an explicit outcome in the two batch tables, including sections without independent new signals.
- All six new signals are original diagnostic descriptions with recognition evidence, consequences, verification criteria, remediation, false-positive exceptions, structured source attribution and named chapter/sections. They are source-derived candidates, **not claims of confirmed incidents in any real repository**.
- Existing relevant records were reused where root cause and remediation overlap, and both original metadata and existing Supporting Publications were preserved. Recheck against concurrently merged content PRs before merging PR #66.
- Bibliographic accuracy: the supplied first-edition PDF's copyright page gives ISBN **978-1-491-96331-9**, while O'Reilly's online catalog uses ISBN **9781492042716** for its ebook listing. These represent separately cataloged formats; the cited chapter/printed-page numbering follows the supplied PDF, not a claimed matching page numbering in O'Reilly's web reader.
- The 2016 examples include historically specific technology/tooling choices. Modern gateway, queue, broker, saga, event-sourcing and CDC alternatives are legitimate when they satisfy the underlying contracts. Neither an unavailable business driver nor absent runtime measurements can be silently inferred as negative evidence.
- A **full monorepo build/test suite was not executed** during book-only content authoring. Static metadata/heading verification and PR diff audit are performed separately and must not be reported as equivalent to green CI.

### Verified PR-head audit (Dec. 2, 2026)

- PR #66 contains **15 distinct changed files** relative to its `master` base: **6 new** signal documents, **8 pre-existing** signal documents with source attribution/enrichment, and **1** full-book analysis.
- Re-fetched all **14** signal records from the committed PR head. Each has valid-position YAML front matter with `id`, `name`, `summary`, `source`, `categories`, and `supportingPublications`; all have Problem, Consequences, Detection, Remediation, Exceptions and human-readable Supporting publications sections. Every touched signal contains the first-edition book exactly once as a structured publication and once as a human-readable citation.
- All **6 new** records have `reporter: null`. The 14 touched IDs are distinct and their file names match IDs. Their declared categories belong to the allowed taxonomy.
- The chapter table has recorded status and outcomes for **all 10** numbered chapters; the first-batch and second-batch subsections cover every named section from the supplied PDF table of contents. The 6/4/4 distinct-record accounting was reconciled against the file list.
- Reviewed the remote unified PR diff; GitHub's combined-status response for the committed head contained **no individual statuses**. This is **not** evidence that a test suite ran or passed; no full local checkout, build or test execution was performed here.
- Reviewed overlapping current-base signal mechanisms and recorded contextual exclusions above. Before merging, inspect any concurrent book/content PRs that have since landed or are queued for integration.

- PR stays **Draft**. Do not merge without explicit user approval.
