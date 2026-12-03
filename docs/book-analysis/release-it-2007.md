# Release It! — first-edition (2007) analysis for Iron Bro

## Publication

- Michael T. Nygard, _Release It!: Design and Deploy Production-Ready Software_, The Pragmatic Bookshelf, first printing April 2007. ISBN 978-0-9787392-1-8.
- Source: user-provided 350-page first-edition PDF; no copyrighted book material is committed.
- Bibliographic reference: https://openlibrary.org/books/OL8592978M/Release_It%21
- This is the **2007 edition**, not the substantively revised 2018 edition.

## Method and rules

One **draft PR** for all 18 chapters. Analyze sequentially in batches of five; after each batch commit, summarize and stop pending `go`. Identify repository-observable and context-dependent issues; compare semantic mechanisms against `master` and other in-progress signal PRs before adding anything. For every book-supported signal (new or existing), add the source to Supporting Publications, citing the chapter/section. Do not convert 2007-specific API constraints into modern universal claims.

## Complete chapter coverage

| Chapter | Title                                                         | Status   | Findings                                                                                             |
| ------- | ------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| 1       | Introduction                                                  | Analyzed | Scope/target framing only; no standalone code signal                                                 |
| 2       | Case Study: The Exception That Grounded an Airline            | Analyzed | REL-001, REL-002, REL-003; cross-service failure propagation                                         |
| 3       | Introducing Stability                                         | Analyzed | REL-002 and REL-006; resilience and longevity framing                                                |
| 4       | Stability Antipatterns                                        | Analyzed | REL-002–005, REL-007–009, RI-TE-001; existing signal attribution                                     |
| 5       | Stability Patterns                                            | Analyzed | REL-004, REL-006, REL-007, RI-TE-001; existing signal attribution                                    |
| 6       | Stability Summary                                             | Analyzed | No standalone signal; reiterates failure inevitability and contextual design judgment                |
| 7       | Case Study: Trampled by Your Own Customers                    | Analyzed | REL-010–012, PERF-002, RI-TE-002; AR-015, SE-008                                                     |
| 8       | Introducing Capacity                                          | Analyzed | Capacity/constraint analysis supports PERF-001 and RI-TE-002; no standalone conceptual signal        |
| 9       | Capacity Antipatterns                                         | Analyzed | PERF-001, PERF-003, PERF-006–007; REL-010–011; DB-001/005, SE-002, API-010                           |
| 10      | Capacity Patterns                                             | Analyzed | PERF-002, PERF-004–005, REL-013; REL-002/005/006, DB-010                                             |
| 11      | Networking                                                    | Analyzed | RI-SE-001, RI-SE-005, REL-014/019, RI-API-001; BE-001 and REL-005 enhanced                           |
| 12      | Security                                                      | Analyzed | RI-SE-002/003/004; privilege and secret-handling risk; no blanket ban on secure diagnostic access    |
| 13      | Availability                                                  | Analyzed | REL-015/016/019, RI-API-001; REL-003/009 enhanced; SLA measurement and failover                      |
| 14      | Administration                                                | Analyzed | REL-017/018, RI-TL-001–004; REL-012 enhanced; AR-015 attribution                                     |
| 15      | Design Summary                                                | Analyzed | Analyzed — synthesis of chapters 11–14; no new independent signal                                    |
| 16      | Case Study: Phenomenal Cosmic Powers, Itty-Bitty Living Space | Analyzed | RI-OB-001; REL-002/004/007 and BE-008 enriched; RI-TL-004 extended                                   |
| 17      | Transparency                                                  | Analyzed | RI-OB-002–011, REL-020; REL-003/009, PERF-005, RI-SE-005 enhanced                                    |
| 18      | Adaptation                                                    | Analyzed | REL-021, RI-AR-001, RI-TL-005; existing schema, API, test, architecture and rollout signals enriched |

## Batch 1: chapters 1–5 — completed

**Result:** 10 new signals; 2 existing signals substantively enriched; 6 existing signals updated with Supporting Publications only. Eleven conceptual candidates/interpretations were rejected or consolidated, as detailed below. Chapters 1–5 have been examined in the provided PDF. Commit changes in this **same draft PR**; await the user's `go` before chapters 6–10.

### New signals

| Signal    | Mechanism                                                                   | Source                                                        |
| --------- | --------------------------------------------------------------------------- | ------------------------------------------------------------- |
| REL-001   | Cleanup failure can skip remaining resource releases                        | Ch. 2, §2.4                                                   |
| REL-002   | Pool checkout or lock acquisition has no bounded wait                       | Ch. 2, §§2.4–2.5; Ch. 3, §3.3; Ch. 4, §§4.3, 4.5; Ch. 5, §5.1 |
| REL-003   | Liveness probe masks a broken critical execution path                       | Ch. 2, §§2.1, 2.3–2.4                                         |
| REL-004   | Critical and noncritical consumers share an unprotected failure domain      | Ch. 4, §§4.2–4.4, 4.6, 4.8; Ch. 5, §5.3                       |
| REL-005   | Stale pooled connection reused after intermediary idle expiration           | Ch. 4, §4.1                                                   |
| REL-006   | Data, logs or caches grow without reclamation or retention policy           | Ch. 3, §3.2; Ch. 5, §5.4                                      |
| REL-007   | Repeated expensive calls continue against a persistently failing dependency | Ch. 4, §§4.1, 4.3, 4.9; Ch. 5, §§5.1–5.2                      |
| REL-008   | Peer coordination creates superlinear connection/message growth             | Ch. 4, §4.7                                                   |
| REL-009   | Critical availability target depends on unprotected less-available services | Ch. 4, §4.10; Ch. 5, §§5.2–5.3, 5.8                           |
| RI-TE-001 | Tests omit failures below a cooperating application's response layer        | Ch. 2, §2.5; Ch. 4, §4.1; Ch. 5, §5.7                         |

### Existing catalog: publication attribution and enrichment

| Signal                                                      | Disposition                  | Source and substantive addition                                                                                   |
| ----------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| BE-005 — Unbounded Outbound Dependency Wait                 | Supporting Publications only | Ch. 4, §§4.1, 4.5, 4.9; Ch. 5, §5.1; not a second “missing timeout” signal                                        |
| BE-004 — Retry Amplification Across Service Layers          | Supporting Publications only | Ch. 4, §4.3; Ch. 5, §5.1; repeated/stacked call attempts                                                          |
| BE-008 — Unbounded Pending Work Accumulation Under Overload | **Enriched**                 | Ch. 4, §§4.4, 4.8–4.9; Ch. 5, §5.5; added upstream/back-end capacity and critical transaction-mix investigation   |
| API-001 — Unbounded Collection API Response                 | Supporting Publications only | Ch. 4, §4.11; Ch. 5, §5.1                                                                                         |
| DB-002 — Unbounded Database Result Materialization          | Supporting Publications only | Ch. 4, §4.11                                                                                                      |
| TE-017 — Missing Negative Path Coverage                     | Supporting Publications only | Ch. 4, §4.1; Ch. 5, §5.7; RI-TE-001 is narrower to transport/protocol faults                                      |
| API-006 — Underspecified Machine-Readable API Errors        | **Enriched**                 | Ch. 5, §§5.2, 5.5; added distinction between input and dependency failures to prevent bad retry/breaker decisions |
| BE-007 — Unconditional Retry of Permanent Failures          | Supporting Publications only | Ch. 5, §§5.1, 5.5                                                                                                 |

### Full first-batch chapter/section decisions

| Section                           | Outcome                              | Reasoning                                                                                                                                                                         |
| --------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ch. 1, 1.1–1.6                    | None new                             | Production readiness, lifecycle economics and pragmatic architecture are evaluation principles; not independently detectable failure mechanisms without concrete evidence         |
| Ch. 2, 2.1–2.5                    | REL-001, REL-002, REL-003; RI-TE-001 | Exception-induced resource leak, connection-pool exhaustion and a misleading HTTP-only health check in the airline incident; negative/fault tests demonstrate failure propagation |
| Ch. 3, 3.1–3.5                    | REL-002, REL-006; REL-004            | Failure modes and chain-of-failure explain bounded waits, steady-state longevity and containment; general resilience aspirations are not separate signals                         |
| Ch. 4, 4.1 Integration Points     | REL-005, REL-007, RI-TE-001; BE-005  | Stale sockets, faults and timeouts; client library details from 2007 are not modern universal assumptions                                                                         |
| Ch. 4, 4.2 Chain Reactions        | REL-004                              | Workload and failure-domain coupling; no separate near-duplicate “chain reaction” signal                                                                                          |
| Ch. 4, 4.3 Cascading Failures     | REL-002, REL-004; BE-004             | Pool/resource exhaustion and repeated calls transmit failure between services                                                                                                     |
| Ch. 4, 4.4 Users                  | BE-008, REL-004                      | Oversized sessions and workload mix; “users are risky” is not a usable signal                                                                                                     |
| Ch. 4, 4.5 Blocked Threads        | REL-002; BE-005                      | Distinct pool acquisition wait vs outbound I/O wait                                                                                                                               |
| Ch. 4, 4.6 Attacks of Self-Denial | BE-008, REL-004                      | Overload induced by promotions or shared resource contention, not a generic marketing/process finding                                                                             |
| Ch. 4, 4.7 Scaling Effects        | REL-008                              | High-fanout peer traffic at realistic replica counts; small fixed clusters are exceptions                                                                                         |
| Ch. 4, 4.8 Unbalanced Capacities  | BE-008, REL-004                      | Compare upstream concurrency/downstream throughput and transaction mix                                                                                                            |
| Ch. 4, 4.9 Slow Responses         | BE-005, REL-007                      | Slow failure propagation; no duplicate “slow response” catch-all                                                                                                                  |
| Ch. 4, 4.10 SLA Inversion         | REL-009                              | Explicit capability availability versus critical dependency availability; don't invent unavailable SLA metrics                                                                    |
| Ch. 4, 4.11 Unbounded Result Sets | API-001, DB-002                      | Existing response and database materialization signals already cover the same issue                                                                                               |
| Ch. 5, 5.1 Use Timeouts           | BE-005, REL-002, BE-004, BE-007      | Outbound, resource-acquisition and retry-specific diagnostics remain separate                                                                                                     |
| Ch. 5, 5.2 Circuit Breaker        | REL-007; API-006                     | Known dependency outage containment, failure-type classification; breaker not universally mandatory                                                                               |
| Ch. 5, 5.3 Bulkheads              | REL-004                              | Partition critical resources only when justified by service importance, risk and capacity cost                                                                                    |
| Ch. 5, 5.4 Steady State           | REL-006                              | Capacity/retention/automatic reclamation across logs, data, memory                                                                                                                |
| Ch. 5, 5.5 Fail Fast              | BE-008, API-006, BE-007              | Reject impossible work early; do not confuse invalid input with dependency outage                                                                                                 |
| Ch. 5, 5.6 Handshaking            | BE-008, REL-004                      | Backpressure/admission control and workload isolation; avoid new duplicate of bounded pending work                                                                                |
| Ch. 5, 5.7 Test Harness           | RI-TE-001; TE-017                    | Inject transport-level failures while preserving existing negative-path coverage                                                                                                  |
| Ch. 5, 5.8 Decoupling Middleware  | REL-004, REL-007, REL-009            | Temporal coupling and fault containment; synchronous communication is a legitimate choice when bounded and appropriate                                                            |

### Rejected or consolidated candidate interpretations (11 groups)

1. “QA passed, so production is ready” — guiding principle without specific standalone repository evidence.
2. “Ivory tower architecture” — subjective characterization rather than a precise diagnostic condition.
3. The exact 2007 Oracle JDBC driver exception and legacy RMI limitations — isolated version/implementation characteristics; extract the generic failure mechanism instead.
4. “All systems should never fail” — nonactionable aspiration; resilience is contextual.
5. “Users are dangerous” — not a code-review signal; inspect actual resource costs and overload behavior.
6. Recommendation to use Java `SoftReference` as a universal solution for session memory pressure — historically specific; avoid prescriptive outdated implementation.
7. Marketing scheduling, email promotion and coupon sharing by themselves — business processes, not necessarily code smells; related resource-isolation consequences already covered.
8. All-to-all peer communication is always wrong — false where membership is small, bounded or required by consensus.
9. Every external call must use a circuit breaker — excessive unconditional prescription; REL-007 requires outage evidence.
10. All synchronous RPC should be replaced with messaging — not a sound universal trade-off; investigate actual availability and semantics.
11. Every test must reproduce every possible transport failure — excessively broad; RI-TE-001 targets credible, consequential paths.

### Cross-PR deduplication and open issues

- Current master already includes API-001, API-006, BE-004, BE-005, BE-007, BE-008, DB-002 and TE-017. Enriched these files directly; no duplicate “new” records.
- Related open PRs #30, #31, #35, #43, #48 and #49 have independent, not-yet-integrated coverage. Check these again as they merge; do not overwrite or silently coalesce unmerged branches.
- All ten new files use curated categories, unique REL/RI-TE IDs, canonical metadata fields, `reporter: null`, first-edition `supportingPublications` and an agent-facing Supporting publications section.
- Some operational evidence (deployment traffic, dependency SLAs, infrastructure policy) can lie outside a repository. Such signals explicitly instruct agents to mark hypotheses as unverified when data are missing.
- The 2007 source predates modern service mesh, managed load balancer, cloud queues and client libraries; modern mechanisms are accepted as substitutes, not treated as missing merely because they do not resemble historical examples.

### Batch 1 validation and limitations

- Verified PR diff consists of **19 files** (10 new signal files, 8 existing signal edits, 1 coverage document).
- Checked all 10 new files for matching IDs, canonical category list shape, `source`, `basis`, explicit `reporter: null`, first-edition source citation and the five mandatory diagnostic sections plus Supporting publications: **10/10 passed**.
- Checked the 8 existing edits for both YAML and body first-edition attribution, exactly once each, plus required sections: **8/8 passed**.
- Cross-checked sibling branches for identifier collisions. `TE-022`–`TE-024` are already used on the Clean Code branch and `TE-025`–`TE-039` on xUnit Test Patterns PR #47. This PR uses the dedicated `RI-TE-*` namespace for its testing findings. No matching `REL-001`–`REL-009` paths were found on the checked sibling branches.
- CI/check-runs are **not configured or not yet reported for this head** at the time of checking; do not call the full repository test suite green. No local complete checkout/build was available through this GitHub connector.
- The Open Library catalog associates ISBN 9780978739218 and copyright 2007 with a later 2012 listing/reprint; the source actually analyzed is the user-provided PDF stating first printing April 2007. Section/page references follow that PDF, not a later revised edition.

## Batch 2: chapters 6–10 — completed

**Scope:** Stability Summary; Trampled by Your Own Customers; Introducing Capacity; Capacity Antipatterns; Capacity Patterns. Source is the user-provided **2007 first edition**, PDF pages/printed pages **144–217**. Twelve new signals, seven existing signals substantively enriched, seven existing signals given Supporting Publications references only. All 5 chapters analyzed, including chapter 6 with no new signal.

### New signals

| Signal    | Diagnostic mechanism                                                                     | Source                           |
| --------- | ---------------------------------------------------------------------------------------- | -------------------------------- |
| REL-010   | Session allocated by anonymous, cookie-less, error or other stateless request            | Ch. 7 §§7.4–7.5; Ch. 9 §9.3      |
| REL-011   | Large serialized session data multiplied by request-time replication                     | Ch. 7 §§7.4, 7.6; Ch. 9 §9.4     |
| REL-012   | QA validation topology fails to exercise critical production network/cluster differences | Ch. 7 §§7.2–7.3                  |
| REL-013   | Mutable cached data outlives required freshness without invalidation                     | Ch. 10 §10.2                     |
| PERF-001  | Per-instance connection pool maxima multiply beyond backend budget across replicas       | Ch. 9 §9.1; Ch. 10 §10.1         |
| PERF-002  | Shared infrequently updated content unnecessarily rendered or computed per request       | Ch. 7 §7.6; Ch. 10 §10.3         |
| PERF-003  | Consumer makes N+1 calls over a remote service API instead of a bounded batch            | Ch. 9 §9.9                       |
| PERF-004  | Cheap/rarely reused entries do not justify cache maintenance and memory overhead         | Ch. 10 §10.2                     |
| PERF-005  | Cache invalidation synchronizes repeated hot-key fetches against origin                  | Ch. 10 §10.2                     |
| PERF-006  | Excessively large cookies are resent and parsed across requests                          | Ch. 9 §9.10                      |
| PERF-007  | Unchanged UI state triggers redundant background requests                                | Ch. 9 §9.3                       |
| RI-TE-002 | Load tests simulate polite cookie-aware clients but omit plausible real-world noise      | Ch. 7 §§7.3–7.5; Ch. 8 §§8.1–8.2 |

### Existing signals: substantive enrichment (7)

| Existing ID | Substantive improvement and book attribution                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REL-005     | Chapter 10 §10.1: a poisoned pooled connection returned repeatedly can cause disproportionate failures; extended pool-error validation and replacement criteria            |
| REL-006     | Chapters 9 §9.8 and 10 §10.2: historical transaction data retention and effective cache budget/lifecycle checks                                                            |
| DB-005      | Chapters 9 §§9.7–9.8: compare SQL execution plans against representative production-sized cardinalities and dynamic query shapes, not a rule against handwritten SQL       |
| TE-021      | Chapters 9 §§9.7–9.8: data-volume and distribution realism for performance-sensitive fixtures; distinguish RI-TE-002's traffic mix                                         |
| SE-002      | Chapter 9 §9.10: cookies holding client-modifiable prices, permissions and authoritative business data must not bypass server validation                                   |
| API-010     | Chapter 9 §9.10: browser-retained serialized state/cookies can outlive releases and break parser schema compatibility                                                      |
| AR-015      | Chapter 7 §7.2: independently maintained repeated environment-specific secrets/hostnames are sources of configuration drift; distinct from intentional override references |

### Existing signals: publication only (7)

| Existing ID | Source                      | Deduplication reason                                                                                |
| ----------- | --------------------------- | --------------------------------------------------------------------------------------------------- |
| REL-002     | Ch. 9 §9.1, Ch. 10 §10.1    | Already describes unbounded resource checkout; not the same as aggregate connection budget PERF-001 |
| BE-008      | Ch. 7 §§7.4–7.5, Ch. 8 §8.2 | Already covers unbounded admission/queueing after overload                                          |
| SE-008      | Ch. 7 §7.2                  | Already covers real secrets stored in source control                                                |
| BE-001      | Ch. 9 §9.6                  | Repeated browser reload can duplicate side effects; existing retry/idempotency signal               |
| SE-015      | Ch. 7 §§7.4–7.6             | Existing abuse/rate limit signal includes excessive bot and scraper demand                          |
| DB-001      | Ch. 9 §9.7                  | Database N+1 already covered separately from new network-RPC PERF-003                               |
| DB-010      | Ch. 10 §10.1                | Existing per-request database client/pool construction already covers connection setup waste        |

### Section-by-section analysis decisions

| Chapter/section                                                 | Outcome and explanation                                                                                                                                                                                                |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6 — Stability Summary                                           | No new signal. Failure inevitably occurs over many requests; whether resilience investment is justified is an engineering trade-off, not an isolated repository defect. Existing chapter 1–5 signals cover mechanisms. |
| 7.1–7.2 — Launch / Aiming for QA                                | REL-012 for production/test topology mismatch; AR-015 and SE-008 for scattered overrides and secrets. Launch ceremony, team size and Conway's law are context, not independent signals.                                |
| 7.3 — Load Testing                                              | RI-TE-002; sessions and "concurrent users" alone poorly represent workload and resource costs. Retain script mix, think times and realistic production demand evidence.                                                |
| 7.4–7.5 — Murder by the Masses / Testing Gap                    | REL-010 and RI-TE-002 for no-cookie/invalid-URL traffic, BE-008 and SE-015 existing for overload and abuse controls. Do not universalize the exact historical retailer's session counts or CAPTCHA/cookie rules.       |
| 7.6 — Aftermath                                                 | REL-011 for large replicated session objects; PERF-002 for unchanged dynamic homepage. Ad hoc throttling and loss of failover are consequences, not universally prescribed fixes.                                      |
| 8.1–8.4 — Definitions, Constraints, Interrelations, Scalability | PERF-001 and RI-TE-002 use system-wide demand and bottleneck reasoning. Not a new signal merely because software can scale horizontally/vertically or throughput depends on workload.                                  |
| 8.5–8.6 — Capacity Myths / Summary                              | Large resource multipliers inform PERF-001–002; no invariant based on 2007 CPU, SAN, bandwidth pricing or fixed capacity estimates.                                                                                    |
| 9.1 — Resource Pool Contention                                  | PERF-001 newly captures aggregate pool budget, REL-002 already captures unbounded acquisition waits. Pool size cannot be chosen independently of backend capacity.                                                     |
| 9.2 — Excessive JSP Fragments                                   | Historically specific permanent-generation/JSP-class loading behavior; broader unbounded retention already in REL-006. No unqualified "JSP fragment" rule.                                                             |
| 9.3 — AJAX Overkill                                             | PERF-007 for redundant requests, REL-010 where background calls create new sessions; old "AJAX vs HTML" and universal JSON-over-HTML opinions not converted to rules.                                                  |
| 9.4 — Overstaying Sessions                                      | REL-011 addresses material payload/retention overhead; the book's hard-coded short session timeout heuristics are not universal across security and UX requirements.                                                   |
| 9.5 — Wasted Space in HTML                                      | Avoid historical spacer GIF/HTML table rules; inspect actual payload and rendering budgets. Not enough evidence for a separate unavoidable code smell without measurable waste.                                        |
| 9.6 — The Reload Button                                         | BE-001 already covers repeatable side effects; users pressing reload is not a code defect.                                                                                                                             |
| 9.7 — Handcrafted SQL                                           | DB-001 and DB-005 plus TE-021. Handwritten SQL is not intrinsically wrong; use representative query plans, data and actual access patterns.                                                                            |
| 9.8 — Database Eutrophication                                   | REL-006 and DB-005 capture long-run growth and plan effects; archival and partitioning remain context-sensitive.                                                                                                       |
| 9.9 — Integration Point Latency                                 | New PERF-003 for per-element network/RPC round trips; DB-001 stays scoped to actual database query N+1.                                                                                                                |
| 9.10 — Cookie Monsters                                          | New PERF-006 for large repeated cookie payload; existing SE-002 and API-010 address authoritative untrusted client state and format compatibility respectively.                                                        |
| 10.1 — Pool Connections                                         | PERF-001, REL-002, REL-005 and DB-010; avoid universal "pool all connections" and unqualified "pool size = request thread count" rules.                                                                                |
| 10.2 — Use Caching Carefully                                    | PERF-004 (low-value cache), PERF-005 (reload stampede), REL-013 (stale mutable cache) and REL-006 (unbounded retention) each have distinct diagnostics.                                                                |
| 10.3 — Precompute Content                                       | PERF-002 when content changes less frequently than requests and computation matters; fully dynamic output can be legitimate for personalized or volatile state.                                                        |
| 10.4–10.5 — Garbage Collector / Summary                         | Monitoring memory/GC is valuable, but 2007 JVM generation flags, SoftReference prescriptions and fixed GC target percentages are not universal modern rules. No new signal.                                            |

### Rejected / consolidated candidate groups (at least 13)

1. Capacity can be inferred directly from session count or "concurrent users" — metric misconception, included in RI-TE-002 evaluation rather than standalone defect.
2. Always maximize connection-pool size to match request handlers — can overload downstream; contextual PERF-001.
3. "All JSP fragments are bad" or disable historical JDK class GC — outdated implementation-specific prescription; monitor real memory behavior under REL-006.
4. Avoid AJAX itself, serialize every web interaction as page navigation — stylistic/UX trade-off, not code smell; PERF-007 targets truly redundant requests.
5. Every session should time out after a single standard deviation of think time — domain-specific 2007 heuristic, not universal.
6. Whitespace, spacer GIFs or HTML table layout always constitute a capacity defect — old delivery-era techniques and absence of evidence; focus on measured impact.
7. Handcrafted SQL is necessarily inferior to ORM output — unsupported absolute claim; DB-005/DB-001 use query evidence.
8. A specific DBA must own every index — organizational workflow, not repository-detectable signal.
9. Always partition, purge or move every historical record off transactional databases — retention/consistency/business trade-offs; REL-006 investigates actual growth and needs.
10. User pressing reload is a defect — user behavior; check non-idempotent effects via BE-001.
11. Cookies must contain only session identifiers — modern signed, encrypted or bounded stateless tokens can be valid; PERF-006/SE-002 are evidence- and trust-boundary-based.
12. All data should always be cached or precomputed — misses, freshness and complexity can outweigh gains; PERF-002/004/013 constrain claims.
13. SoftReference, JDK 1.4/5 flags and a universal GC utilization threshold are mandatory — historically specific and obsolete across runtimes.
14. Every ordinary object pool is wrong — context-dependent creation costs, false positive without measured overhead.
15. Never serve reports from a transactional database — better investigated through measurable query contention and workload budget, not universal separation.
16. Every stale cached value is a defect — only where freshness contract is violated (REL-013).

### Cross-book consistency and limitations

- `RI-TE-001` is the prior batch's integration-fault test signal. It was renamed from `TE-025` **because PR #47 already uses TE-025–TE-039**; new `RI-TE-002` keeps the dedicated, collision-resistant namespace.
- The 2007 examples describe J2EE, Oracle 9i, permanent generation, RMI, early AJAX, dial-up and SAN assumptions. Signal definitions generalize only observable mechanisms; historical constants and vendor recommendations do not become validation thresholds.
- Some tests require deployment manifests, traffic models or production metrics not present in the inspected repository. Agent guidance explicitly treats missing operational evidence as an **unverified hypothesis**, not a confirmed defect.
- Report exact source chapters instead of invented page ranges; citations use the Open Library edition record and do not redistribute source text.
- As other in-progress book PRs merge, check semantic overlaps and resolve further ID collisions before final merge; batch 2 catalog validation is recorded separately.

### Batch 2 validation (head after chapter 6–10 changes)

- **PR diff:** 41 changed files in total: 22 added signal documents (10 batch 1 and 12 batch 2), 18 modified existing signal documents, and 1 chapter-analysis document. No deleted files.
- **Static audit:** reconstructed all 22 new signal files from the GitHub PR diff. Verified ID matches filename, unique IDs, valid nonempty JSON-compatible category arrays, explicit source/basis/reporter metadata, diagnostic sections (Problem, Consequences, Detection, Remediation, Exceptions) and source citation in both YAML and prose. **22/22 passed**.
- **Existing-signal attribution:** verified all 18 modified files add the 2007 first-edition Supporting Publications entry in both YAML and body: **18/18 passed**. This covers 7 substantive enrichments and 7 attribution-only changes in batch 2 (plus 4 already-modified records and other batch 1 changes).
- **Coverage:** chapters **1–10** marked Analyzed, including chapter 6 which produced no new records. Next: chapters 11–15.
- **Collision check:** prior TE-025 collides with xUnit Test Patterns PR #47 (TE-025–TE-039); this branch instead has `RI-TE-001` and `RI-TE-002`. New performance and reliability IDs have no same-path collisions in the inspected sibling branches; recheck on merge.
- **Executable validation:** GitHub reports **zero check runs and zero commit statuses** for the audited head. The repository test suite and full application build were not executed in the available connector environment. Static correctness is not CI green.
- **Source:** all section references were read in the user-provided PDF. Source snippets are paraphrased and not copied into the repository.

## Batch 3: chapters 11–15 — completed

**Source:** user-provided PDF of Michael T. Nygard's _Release It!_ (first edition, 2007), printed pp. 219–250. The chapter's example technology stack reflects 2007 practices; signals are grounded in its **actual mechanisms**, not assumed to endorse all modern implementations. Chapter 15 was assessed as a summary, not artificially inverted into additional findings.

**Batch outcome:** 16 new signals; 5 pre-existing-in-PR or catalog signals substantively expanded with detection guidance; one existing catalog signal has its first-edition source range extended. Other proposals were consolidated into existing signals or rejected as unsafe/universal assumptions.

### New signals (16)

| Signal     | Reviewable mechanism                                                                 | Book location              |
| ---------- | ------------------------------------------------------------------------------------ | -------------------------- |
| RI-SE-001  | Privileged listener bound to an unintended interface/network                         | Ch. 11 §11.1; Ch. 15       |
| RI-SE-005  | Sensitive integration egress follows the wrong network route                         | Ch. 11 §11.2; Ch. 15       |
| REL-014    | Consumer binds to a particular cluster member, defeating stable endpoint failover    | Ch. 11 §11.3; Ch. 13 §13.3 |
| REL-019    | Critical workflow state remains volatile on a failover-prone node                    | Ch. 11 §11.3; Ch. 13 §13.4 |
| RI-SE-002  | Serving process retains unnecessary administrative privileges                        | Ch. 12 §12.1               |
| RI-SE-003  | Production secrets are packaged with install/release/support artifacts               | Ch. 12 §12.2; Ch. 14 §14.2 |
| RI-SE-004  | Unrestricted core/crash dumps expose sensitive process memory                        | Ch. 12 §12.2               |
| REL-015    | Failed backends remain eligible because routing lacks effective health-aware removal | Ch. 13 §13.3               |
| REL-016    | HA deployment relies on a single irreplaceable controller                            | Ch. 13 §13.4               |
| RI-API-001 | Backend generates external absolute URLs using internal proxy-side origin            | Ch. 13 §13.3               |
| RI-TL-001  | Operators edit internal component wiring to change environment properties            | Ch. 14 §14.2; Ch. 15       |
| RI-TL-002  | Install/restore lifecycle silently overwrites current production configuration       | Ch. 14 §14.2               |
| RI-TL-003  | Replicas meant to share configuration drift without a consistency mechanism          | Ch. 14 §14.2               |
| REL-017    | Startup advertises readiness or accepts work before required initialization          | Ch. 14 §14.3               |
| REL-018    | Shutdown aborts in-flight transactions instead of bounded drain/recovery             | Ch. 14 §14.3               |
| RI-TL-004  | Essential repeated administrative actions are manual GUI-only without safe scripting | Ch. 14 §14.4; Ch. 15       |

### Enrichments and supporting publications

| Signal                           | Change and dedup boundary                                                                                                                                                                                           | Source                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| REL-003 (new in batch 1)         | **Enriched:** functional/synthetic checks must distinguish successful business outcome from mere process liveness or an HTTP 200; preserve liveness/readiness distinction and avoid test-induced business mutations | Ch. 13 §§13.2–13.3             |
| REL-009 (new in batch 1)         | **Enriched:** explicit availability expectations must be per business capability, with accepted response times/success and sampling criteria; absence of a precise SLA is not itself proof of faulty code           | Ch. 13 §§13.1–13.2             |
| REL-012 (new in batch 2)         | **Enriched:** focus on topology, multiple-instance behavior, network boundaries and filesystem separation rather than arbitrary equality of QA and production configuration                                         | Ch. 14 §14.1                   |
| REL-005 (new in batch 1)         | **Enriched:** cluster failover can invalidate a transport connection despite a stable virtual IP; pool invalidation and reconnect must be verified                                                                  | Ch. 11 §11.3                   |
| BE-001 (existing catalog signal) | **Enriched:** an interrupted update around an ambiguous node failover needs idempotent or transaction-aware recovery; preserve the retry-safety contract                                                            | Ch. 11 §11.3                   |
| AR-015 (existing catalog signal) | **Supporting Publications expanded:** environment-specific property ownership and copy/paste configuration facts, not all replica-level operational drift                                                           | Ch. 14 §14.2 (also Ch. 7 §7.2) |

**Other existing-signal choices without duplicate files:** SE-018 already covers database-specific unnecessary public exposure; SE-016 covers unsafe security defaults; SE-004 covers logged diagnostic data (raw dumps add another exposure mechanism); SE-008 covers secrets **committed to Git**, but Ch. 12 does not endorse a blanket prohibition on securing versioned configuration. REL-003 already covers false-positive health probes, while REL-015 requires the separate failure of routing decisions. BE-001 already covers ambiguous replay instead of adding a failover-specific duplicate. RI-TL-001/003 are distinct from AR-015: risky operator _editing surface_, diverging effective _replica runtime values_, and independently maintained _authoritative definitions_ have different evidence and fixes.

### Chapter and section decisions

| Source                                     | Disposition                          | Notes                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 11.1 Multihomed Servers                    | RI-SE-001                            | Unexpected listener bindings can broaden administrative exposure. Not every wildcard bind is insecure if correct network policy isolates it.                                                 |
| 11.2 Routing                               | RI-SE-005                            | Evaluate explicitly required VPN/private network egress and actual routing. Do not declare all publicly routed encrypted APIs unsafe.                                                        |
| 11.3 Virtual IP Addresses                  | REL-014, REL-019; REL-005, BE-001    | Stable addresses do not migrate in-memory state or live TCP/transaction context; no fixed “use a VIP” prescription because modern gateways and service discovery exist.                      |
| 12.1 Principle of Least Privilege          | RI-SE-002                            | Check **effective retained** process privileges rather than relying on root UID or public port alone.                                                                                        |
| 12.2 Configured Passwords                  | RI-SE-003, RI-SE-004                 | Secrets may leak through install/support copies or raw crash dumps; do not duplicate committed-secret signal SE-008 or require blanket dump prohibition.                                     |
| 13.1 Gathering Availability Requirements   | REL-009 enrichment                   | Cost/benefit estimates are business input; book's numeric 'nines' and cost multipliers are examples, not universal forecasts or code signal thresholds.                                      |
| 13.2 Documenting Availability Requirements | REL-003 and REL-009 enrichment       | Define capability, correct results, response time, monitoring perspective and sampling; no standalone “ambiguous SLA” code defect.                                                           |
| 13.3 DNS Round-Robin                       | REL-015, REL-014                     | Static DNS selection without health-aware failover may send clients to dead nodes; DNS alone not categorically defective, including modern health-checked routing.                           |
| 13.3 Reverse Proxy                         | RI-API-001, REL-015                  | Generate external links/callbacks for public host and trusted proxy context; avoid naive internal-host redirects. No categorical preference for a specific historical reverse proxy product. |
| 13.3 Load Balancers                        | REL-003, REL-015                     | Validate business-service health and effective target removal, not just appliance choice or legacy SSL offload preference.                                                                   |
| 13.4 Clustering                            | REL-016, REL-019                     | A unique, unprotected controller and volatile state can undermine promised HA; singleton **leader roles** are acceptable with proven failover.                                               |
| 14.1 Does QA Match Production?             | REL-012 enrichment                   | Compare **graph topology** and critical network/cluster characteristics before cataloguing harmless hostname differences.                                                                    |
| 14.2 Configuration Files                   | RI-TL-001/002/003; RI-SE-003; AR-015 | Distinguish editing internal wiring, overwriting live state during releases, unexpected replica drift and independent sources of truth.                                                      |
| 14.3 Start-up and Shutdown                 | REL-017/018                          | Initialize before advertising readiness; stop admission and drain active work with deadline on shutdown. No universal requirement to abort process on every startup failure.                 |
| 14.4 Administrative Interfaces             | RI-TL-004                            | Repeatable operations should be safely scriptable; GUIs remain appropriate when backed by a controlled operational API.                                                                      |
| Ch. 15 Design Summary                      | No new                               | Consolidates chapters 11–14, including network bindings, privilege, availability, config and lifecycle. No fifth-chapter quota.                                                              |

### Rejected or consolidated interpretations

1. Every application must bind to exactly one fixed interface — platform-specific and may be safely restricted by network controls.
2. Every third-party integration must use a VPN — architecture-specific; encrypted, approved public APIs remain valid.
3. All failover-aware clients must use a _virtual IP_ — modern cloud service discovery and managed load balancers are equivalent when tested.
4. Retrying _all_ failed failover operations is safe — writes may have ambiguous commit status (BE-001).
5. Running as UID 0 inside every isolated container automatically means unrestricted host root — requires effective capability/mapping assessment.
6. All production credentials in configuration necessarily belong in Git or should never be versioned — the actual issue is access, copy/distribution and secret lifecycle, not a universal storage-tool rule.
7. Always disable memory dumps — secure incident debugging can be justified with access and retention controls.
8. Five nines is always necessary, or the book's specific dollar-per-downtime formulas apply to every company — business-dependent targets.
9. DNS round-robin is invariably defective — provider health checks, client failover and explicit accepted availability levels can make it appropriate.
10. An HA leader is inherently a single point of failure — a singleton _role_ with election and standby can be correct.
11. Reverse proxies must terminate all TLS — end-to-end encryption, proxy termination and offloading require case-specific trust and latency analysis.
12. All configuration differences between QA and production are defects — intentional names, secrets, budgets and host counts are necessary differences.
13. Configuration must be moved outside release directories in all software — immutable versioned desired state can intentionally update it with explicit controls.
14. Any GUI administration is wrong — rare interactive or safety-gated actions may be appropriate; only routine manual-only workflows justify RI-TL-004.
15. Processes must never accept **any** connection before everything initializes — status/liveness and deliberately degraded independent routes can function correctly.
16. Every shutdown must complete all in-flight operations at any cost — bounded shutdown, durable handoff and emergency termination remain valid.
17. Every cluster must use a pair of dedicated hardware load balancers — obsolete/cost-specific recommendation; choose mechanisms according to actual traffic and guarantees.

### Audit notes

- The book's networking diagrams and service failover descriptions were inspected in the original PDF; related signals use paraphrase, not copied illustrations or long quotations.
- New IDs were chosen to avoid cross-book clashes: reliability IDs `REL-014`–`REL-019`, and book-namespaced `RI-SE-*`, `RI-TL-*`, `RI-API-*`. Verify again after concurrent PRs merge.
- Readiness and shutdown evidence may reside in code, IaC, PaaS configuration or operational policy. **Do not report a confirmed defect when those resources are unavailable**; record a testable hypothesis.
- Historical batch-3 status: chapters 16–18 and the final audit were pending at that point; both are now complete below.

### Batch 3 validation and follow-up

- **Historical batch-3 PR snapshot:** 57 changed files overall: **38 new signal documents**, **18 existing signal documents modified**, plus this analysis ledger. All 16 batch-3 additions are included; no deleted files.
- **Static checks:** every one of the 38 new Markdown files was reconstructed from the PR patch and checked for unique ID matching filename, YAML frontmatter, supported category labels, required source/basis/reporter/publication metadata, five investigation sections and a duplicated readable first-edition source citation: **38/38 passed**.
- **Existing signal citations:** fetched each of the 18 modified canonical signal files and checked for matching first-edition publication records in both YAML and prose: **18/18 passed**. BE-001 originally had **two** book entries for different sections; these have since been consolidated into **one publication record** retaining both chapter references.
- **Historical batch-3 source coverage:** chapters **1–15** analyzed at that point, including chapters 1, 6 and 15 with no independent new signal. Chapters 16–18 have subsequently been completed.
- **Cross-PR check:** examined new signal file paths on sibling book branches (including Clean Code, xUnit Test Patterns, Ousterhout, Software Architecture Patterns and other in-progress PRs); no direct path collisions with the new batch-3 IDs found. Semantic overlap should be rechecked at integration because branches continue to evolve.
- **Executable CI:** a full repository test/build has not been run through these GitHub-only authoring tools; do not treat static content checks as a green CI pipeline.
- **Work remains draft:** no merge or Ready-for-Review transition was performed.

## Batch 4: chapters 16–18 — completed

**Source:** Michael T. Nygard, _Release It!_, **first edition (2007)**, user-provided PDF, printed pp. 252–334. All three numbered chapters were read, including sections without a distinct actionable finding. The chapter 16 incident and 17–18 advice are interpreted as diagnostic cues, not as claims that a pattern automatically makes code wrong.

### New signals (15)

| Signal    | Mechanism                                                                             | Source                            |
| --------- | ------------------------------------------------------------------------------------- | --------------------------------- |
| RI-OB-001 | Completed-only latency averages hide blocked/in-flight requests                       | Ch. 16 §16.6; Ch. 17 §17.1        |
| RI-OB-002 | Mandatory scheduled job/entry feed silently fails to run or complete                  | Ch. 17 §§17.1, 17.7               |
| RI-OB-003 | Noisy false-positive alerts obscure action-required failures                          | Ch. 16 §16.8; Ch. 17 §§17.4, 17.7 |
| RI-OB-004 | Cross-service transaction logs lack stable correlation identity                       | Ch. 17 §17.4                      |
| RI-OB-005 | Critical runtime state changes cannot be observed or reconstructed                    | Ch. 17 §§17.1, 17.4, 17.7         |
| RI-OB-006 | In-process-only monitoring cannot detect its own dead/hung process                    | Ch. 17 §17.5                      |
| RI-OB-007 | Infrastructure status is not mapped to impacted business capabilities                 | Ch. 17 §§17.1–17.2, 17.5          |
| RI-OB-008 | Saturated bounded resources have no useful occupancy/wait metrics                     | Ch. 16 §§16.6–16.7; Ch. 17 §17.1  |
| RI-OB-009 | Monitor-specific alert/rollup policy is intertwined with core business code           | Ch. 17 §17.2                      |
| RI-OB-010 | Network-monitoring transport shares outage mode without silence alerts                | Ch. 17 §17.5                      |
| RI-OB-011 | Misleading operational log severity or wording prompts wrong action                   | Ch. 17 §17.4                      |
| REL-020   | Failure of optional telemetry persistence blocks a business operation                 | Ch. 17 §17.7                      |
| REL-021   | Mutable static asset URL breaks N/N+1 rolling coexistence                             | Ch. 18 §18.4                      |
| RI-AR-001 | Independent applications depend on another system's private DB schema                 | Ch. 18 §18.3                      |
| RI-TL-005 | Repeated releases require unique manual coordination instead of a repeatable workflow | Ch. 18 §18.4                      |

### Existing signals enriched (18, all with Supporting Publications)

Here “existing” means present in the working PR before the final batch; some were first introduced in batches 1–3. Every entry below received **substantive** diagnostic text and a first-edition attribution, not only a citation:

| IDs                       | Additions and reason for reuse                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REL-002, BE-008           | Low CPU and benign completed-request latency can conceal blocked pools and saturation of a much smaller downstream integration; no new duplicate pool-wait signal |
| REL-004, REL-007          | Isolation and timely rejection of persistently failing optional integrations are distinct existing mechanisms; the scheduling case illustrates both               |
| REL-003, REL-009          | Distinguish process green from business-feature success; explicitly tie availability metrics to the capability users require                                      |
| PERF-005                  | A read/display path that accidentally updates state can broadcast invalidation and repeatedly flush every peer's cache                                            |
| REL-008, REL-014, REL-016 | Peer/discovery graph and replaceable leader/cluster membership constraints; avoid new names for already cataloged scale/failover issues                           |
| RI-SE-005                 | Observability traffic includes potentially sensitive operational metadata; use intended network boundary and transport protections                                |
| RI-TL-004                 | Scriptable cross-instance diagnosis instead of repeated GUI inspection on every server                                                                            |
| REL-018                   | Ensure traffic draining and in-flight work handling during staged release overlap                                                                                 |
| DB-008                    | Mixed-version reads/writes during phased schema migration; validate **semantic** compatibility and rollback                                                       |
| API-010                   | Version negotiation and supported old clients across independently deployed service protocols                                                                     |
| TE-006, AR-005            | Explicit collaborators and cohesive object boundaries for focused testing; not a ban on long classes or a demand for ubiquitous DI                                |
| AR-019                    | Remove temporary migration bridges and old assets only after retirement criteria and rollback window                                                              |

**Publication-only changes in batch 4:** zero. All qualifying book-supported findings in this batch either required a new distinct signal or added concrete new criteria to an existing one.

### Section-level coverage decisions

| Section                                                                                              | Outcome                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16.1–16.5 Peak Season; Baby's First Christmas; Taking the Pulse; Thanksgiving Day; Black Friday      | Scenario and baseline metrics; no generic “retailer traffic is dangerous” signal. Monitoring methods inform RI-OB-001/008                                                                   |
| 16.6–16.7 Vital Signs; Diagnostic Tests                                                              | RI-OB-001 and RI-OB-008; enrich REL-002/BE-008 with pool/thread evidence and low CPU in a service that cannot complete requests                                                             |
| 16.8–16.10 Call in a Specialist; Compare Treatment Options; Does the Condition Respond to Treatment? | REL-004/007, RI-TL-004, RI-OB-003; degraded optional scheduling, scripts and alarm quality. Emergency thread-pool tuning is an incident response, **not** a recommended universal setting   |
| 16.11 Winding Down                                                                                   | Follow-up recovery as incident context; do not create another generic “outages are bad” signal                                                                                              |
| 17.1 Perspectives                                                                                    | RI-OB-001/002/005/007/008; feature status and historical/technical business perspectives are distinct but only diagnosable gaps become signals                                              |
| 17.2 Designing for Transparency                                                                      | RI-OB-007/009, PERF-005; decouple measurement/alert policy from app code; observe cross-node cache invalidation effects                                                                     |
| 17.3 Enabling Technologies                                                                           | Instrumentation capability already represented in RI-OB-005/008; no arbitrary requirement for Java MBeans                                                                                   |
| 17.4 Logging                                                                                         | RI-OB-003/004/011; distinguish log quality, correlation and actionable severity. Message catalogs/JDBC client details are not universal syntax requirements                                 |
| 17.5 Monitoring Systems                                                                              | RI-OB-006/010; external observation, agent-loss detection and shared network-partition risk. Do not assume a particular monitoring vendor or SNMP implementation                            |
| 17.6 Standards, De Jure and De Facto                                                                 | JMX/SNMP technical examples inform discoverable scriptable metrics; no new generic rule requiring SNMP/JMX                                                                                  |
| 17.7 Operations Database                                                                             | RI-OB-002/005, REL-020; job completion and meaningful state, while optional telemetry should not create an unprotected blocking business dependency                                         |
| 17.8 Supporting Processes                                                                            | Feedback/decision loop improves operational practice, but organizational OODA/Deming process is not a standalone code signal                                                                |
| 17.9 Summary                                                                                         | No new: synthesis of transparency findings                                                                                                                                                  |
| 18.1 Adaptation Over Time                                                                            | Evolution as an imperative is not independently detectable bad code                                                                                                                         |
| 18.2 Adaptable Software Design                                                                       | TE-006, AR-005: cohesive responsibilities and explicit testable dependencies; no blanket requirement to introduce DI patterns                                                               |
| 18.3 Adaptable Enterprise Architecture                                                               | RI-AR-001; API-010, REL-008/014/016: service ownership, database/schema/version coupling and per-node identity concerns. Shared databases with deliberately governed contracts remain valid |
| 18.4 Releases Shouldn't Hurt                                                                         | RI-TL-005, REL-021; DB-008, API-010, REL-018, AR-019: repeatable deployments, asset versioning, mixed-version correctness, safe cleanup                                                     |
| 18.5 Summary                                                                                         | No new: adaption and feedback synthesis                                                                                                                                                     |

### Rejected or consolidated interpretations (14)

1. The retailer's exact Thanksgiving/Black Friday traffic levels are an industry-wide capacity threshold (event-specific, not portable).
2. Higher average latency of only **completed** requests proves end-to-end performance is healthy (RI-OB-001 addresses what completion-only measurement misses).
3. High thread count or low CPU alone proves a missing timeout or resource leak (requires waiting-state and actual dependency evidence; REL-002/BE-008).
4. Every optional dependency needs the same bulkhead and hard request cap (risk/cost must justify isolation; REL-004/007).
5. Every operator must log into each JVM to run JConsole or JMX scripts (legacy platform implementation detail, not a cross-platform requirement).
6. Every metric needs a separate custom exporter or one consolidated proprietary dashboard (existing tracing and managed platform telemetry may suffice).
7. Every application should adopt SNMP, JMX, MBeans and a central OpsDB (2007-specific tooling; modern alternatives are valid).
8. Every log message requires a numeric code or exact programmer-chosen severity (report only consequential diagnostic ambiguity).
9. Any lost telemetry makes a transaction fail (business auditing/regulated events may explicitly require durability; REL-020 is conditional).
10. All external monitoring must run on a physically separate network (independent failure visibility can be achieved with protected silence alarms and external checks).
11. All objects must depend only on abstract interfaces, regardless of cohesion, actual change patterns or test cost (overly broad DI prescription).
12. Every system integration must be replaced with asynchronous messaging (synchronous protocols can be well-defined and appropriate).
13. Any direct database read by another app is wrong (governed analytics/read models and explicit shared data contracts may be valid).
14. Every deployment must be zero-downtime with no human approval (availability requirements, maintenance contracts and safety/regulatory approvals vary).

### Final integration reconciliation

- Renamed the original `signals/architecture/AR-024.md` candidate to **`signals/architecture/RI-AR-001.md`** because `AR-024` now exists on `master` with a different meaning. Its diagnostic content and first-edition attribution were retained. This avoids overwriting a canonical signal after parallel PR merges.
- Testing signals use **`RI-TE-001`** and **`RI-TE-002`**, because Clean Code and xUnit book PRs own other newly allocated `TE-0xx` identifiers.
- Citation metadata has been normalized to **one book entry per signal**, with distinct relevant chapters consolidated in the title rather than duplicated identical publication records.
- Review again before merge if other book PRs change canonical contracts or expose _semantic_ overlap; a file-path collision check alone cannot certify semantic uniqueness.

## Final audit, integration and limitations — 2026-12-02

**Outcome:** All **18 of 18** numbered chapters reviewed against the first-edition source PDF; none skipped. The final PR changes **76 files**: **53 added signal documents**, **22 enriched/attributed existing signal documents**, **1 chapter-analysis ledger**. No signals were merged to `master` and PR #50 remains **Draft**.

### Canonical authoring contract

- **53/53 new** signals have unique frontmatter `id` matching filename, `name`, `summary`, `source: ai`, `basis: literature-derived`, supported categories, explicit `reporter: null`, Supporting Publications and substantive Problem / Consequences / Detection / Remediation / Exceptions sections.
- **22/22 existing modified** signals were reviewed for an explicit reporter decision, the Nygard first-edition book citation in both frontmatter and readable Supporting publications, and investigation/remediation sections. These changes preserve any original `source: human`, `legacyId` or independent literature attributions.
- Canonical `supportingPublications` titles are constrained to **300 characters**; the book is represented **once per signal**, listing all relevant chapters. Consolidated duplicate book entries originating from earlier batches rather than retaining multiple identical source URLs for the same publication.
- **Bibliography check:** user-provided PDF identifies Michael T. Nygard, first printing **April 2007**, The Pragmatic Bookshelf, ISBN **978-0-9787392-1-8**. The bibliographic Open Library record for that ISBN lists a **2012 reprint/catalog date** and original **2007 copyright**. Attribution throughout intentionally refers to the **2007 first-edition text**, not the revised 2018 edition.

### Semantic overlap and duplicate-finding boundaries

- `PERF-003` (per-item remote RPC round trips) is narrower than master `AR-032` (overfragmented service boundaries); do not report both for one root-cause request orchestration problem.
- `REL-021` (unversioned **static asset URLs**) is a specific rolling-release failure, separate from the broader master `AR-025` (runtime-component protocol compatibility). Prefer the narrowest explanation if both match the same defect.
- `RI-AR-001` (cross-system access to another owner's mutable DB schema) is not `AR-015` (independently maintained copies of one authoritative fact) nor `DB-008` (live schema migration compatibility).
- `RI-OB-006` (silent process death) and `RI-OB-010` (monitoring network partition) require different fault injection and remediation, despite both involving missing observations.
- `RI-OB-007` (no observability mapping from infrastructure to business impact) is separate from `REL-003` (incorrect health-probe result) and `REL-009` (actual end-to-end availability objective/dependency exposure).
- `RI-TL-004` (administration is manual GUI-only) and `RI-TL-005` (multi-step release choreography is not reproducible) are separately testable. Each signal instructs reviewers to avoid duplicate findings when the same defect triggers both.
- The new `RI-SE-003` (secrets in distributable artifacts) is distinct from `SE-008` (credentials committed to source control), though a single exposure can violate both; report one root exposure.
- 2007-specific products, JVM flags, fixed thresholds and unconditional design prescriptions were rejected or contextualized in each batch ledger. The book is a supporting reference, not evidence of a defect in any particular repository.

### Master integration and conflict resolution

- The parent catalog advanced substantially during this book review. To avoid losing parallel work, merged the current `master` into the **draft feature branch** with merge commit `562cdddee4d77d97ef9c8ee3002453169cb6615b`; **this did not merge the PR into master**.
- Precisely **six shared files** had simultaneous edits: `AR-005`, `AR-015`, `AR-019`, `TE-006`, `TE-017`, `TE-021`. Reconciled these by retaining **every line from current master** and applying this PR's additional citation and diagnostic text; inspected all six resulting documents.
- Earlier `AR-024` ID conflict was resolved as `RI-AR-001` before integration. Earlier `TE-025` conflict was resolved as `RI-TE-001`; related `RI-TE-002` uses the same namespace.
- Immediately after integration, GitHub comparison of `master...content/release-it-2007` showed **0 commits behind**, **76 changed files**, and PR #50 remained **Draft**. New commits or other parallel PR merges may change these facts later.
- File-path collision checks across active xUnit, Clean Code, frontend, design-pattern, AntiPatterns, crime-scene and Unit Testing branches found **no direct new-path collisions**. This does not guarantee freedom from semantic overlap in future merges.

### Verification boundary

- Static content, required fields, first-edition attribution, chapter inventory, unique IDs and the six content merge resolutions have been checked. **No executable build/unit/integration test suite** was run; GitHub did not show a CI check result at the earlier audit point, and the working container cannot access the GitHub remote to run a local full checkout. Therefore this review **does not assert CI is green**.
- Signals requiring production traffic, cloud networking, live alerting, SLA data or dependency-failure injection contain **conditional investigation criteria**. These cannot be independently confirmed from a catalog PR and must not be reported as deployed defects without evidence.
- Final action: retain PR as **Draft** for external review and future applicable CI. **No merge is authorized.**

## Review checklist

- [x] All 18 numbered chapters examined, including chapters 1, 6 and 15 with no standalone new signal
- [x] All four batches' source-to-signal candidate decisions recorded
- [x] Cross-PR file path check completed for every open signal PR; renamed colliding AR-024 to RI-AR-001, isolated test IDs; recheck at final merge
- [x] All Supporting Publications checked against first edition, 2007; single book record per signal
- [x] All 53 newly added records have Problem, Consequences, Detection, Remediation and Exceptions, with contextual evidence criteria
- [x] Full static metadata/publication audit: 53 new + 22 modified existing signal documents; full repository build/tests still unverified
- [x] Entire book final editorial audit complete; PR remains Draft pending external review and CI

## Pending concerns

Other book PRs may introduce semantic overlap after this review. Before merge, reconcile newly updated master and rerun any repository content validators; no automatic merge or READY transition is authorized.
