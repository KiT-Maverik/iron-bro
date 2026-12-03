# Designing Data-Intensive Applications — signal extraction audit

## Bibliography and source fidelity

- **Author:** Martin Kleppmann.
- **Work:** _Designing Data-Intensive Applications: The Big Ideas Behind Reliable, Scalable, and Maintainable Systems_.
- **Supplied source:** O'Reilly Media **Sixth Early Release (July 11, 2016)**, 491 PDF pages (copyright 2016). This is **not** the final March 2017 first edition.
- **Publisher's first-edition book page (reference URL, not a claim of identical source pagination):** https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- **Printed page labels and section names below refer only to the supplied early-release PDF.** The missing final chapter is neither silently inferred nor reported as analyzed.
- **Repository base:** `master`, not the old `main` snapshot. Dedicated branch `content/designing-data-intensive-applications-2016`. One draft PR for all batches.
- **Method:** inspect every chapter, identify repository-visible code/config/schema/test decisions and their causal mechanisms; compare against canonical records before adding source-specific supporting publications. Book design choices are not universal rules. Each count below is per distinct signal document, not per topic mention.

## Complete contents and progress (supplied PDF)

| Batch | Chapter | Source's title                                   | Printed pages | Status              |
| ----- | ------: | ------------------------------------------------ | ------------- | ------------------- |
| 1     |       1 | Reliable, Scalable and Maintainable Applications | 1–20          | Analyzed; committed |
| 1     |       2 | Data Models and Query Languages                  | 25–62         | Analyzed; committed |
| 1     |       3 | Storage and Retrieval                            | 67–100        | Analyzed; committed |
| 1     |       4 | Encoding and Evolution                           | 107–135       | Analyzed; committed |
| 1     |       5 | Replication                                      | 145–186       | Analyzed; committed |
| 2     |       6 | Partitioning                                     | 191–208       | Analyzed; committed |
| 2     |       7 | Transactions                                     | 213–257       | Analyzed; committed |
| 2     |       8 | The Trouble with Distributed Systems             | 265–302       | Analyzed; committed |
| 2     |       9 | Consistency and Consensus                        | 311–363       | Analyzed; committed |
| 2     |      10 | Batch Processing                                 | 377–416       | Analyzed; committed |
| 3     |      11 | Stream Processing                                | 425–464       | Analyzed; committed |

**Source limitation:** The early-release contents end with Chapter 11, not with Chapter 12 of the final first edition; a review of this PDF cannot certify final-edition coverage.

## Batch 1 — chapters 1–5 (completed 2026-12-02)

**Result:** 5/5 chapters examined; **11 new signal files**, **3 substantively enriched canonical records**, **5 canonical records updated with Supporting Publications only**. Ten nonqualifying/overlapping _proposal clusters_ were rejected or absorbed (counted by mechanism, not number of mentions in the book). These counts are distinct changed files. All source citations refer to the supplied 2016 Sixth Early Release, not unverified pages in the 2017 edition.

### Chapter 1 — Reliable, Scalable and Maintainable Applications (pp. 1–20)

- **New [DDIA-001](../../../signals/designing-data-intensive-applications/DDIA-001.md):** calculating an alleged _global_ p95/p99 by averaging local quantiles; the book (pp. 12–14) explicitly warns against such aggregation. Detection examines the actual metrics transformation and its claim, not the presence of a percentile chart.
- **New [DDIA-002](../../../signals/designing-data-intensive-applications/DDIA-002.md):** coordinated omission from closed-loop generators presented as independent-arrival load tests (pp. 13–14). A purposefully fixed-concurrency test is a legitimate exception.
- **[REL-013](../../../signals/reliability/REL-013.md): Supporting Publications only.** Figure 1-1 and pp. 2–3 show application-owned cache invalidation/update responsibility. The canonical record already has sufficient consistency and exception gates.
- **Rejected/absorbed:** (R1) generic “all caches are bad” duplicates REL-013 and ignores valid freshness budgets; (R2) a universal demand for p99/SLOs ignores criticality and cost; (R3) mandatory distributed infrastructure for all services conflicts with the chapter's premature-scaling warnings.

### Chapter 2 — Data Models and Query Languages (pp. 25–62)

- **New [DDIA-003](../../../signals/designing-data-intensive-applications/DDIA-003.md):** large mutable document aggregates whose actual narrow access/update patterns defeat locality (pp. 38–41). Detect demonstrable access/rewriting work; efficient native partial updates are exceptions.
- **[AR-015](../../../signals/architecture/AR-015.md): Supporting Publications only.** The book's many-to-one relationship discussion (pp. 31–33) shows redundant human-meaningful data, stable identifiers and update anomalies; AR-015 already covers independent sources of truth.
- **[DB-003](../../../signals/database/DB-003.md): substantive enrichment.** Add a field-projection check spanning document/locality and column-store access (§Data locality, pp. 40–41; Ch. 3 §Column-oriented storage, pp. 93–96).
- **Rejected/absorbed:** (R4) “document stores are categorically inferior to relational stores” is not a code-reviewable defect; (R5) “every many-to-many relationship must use a graph database” is a tool-selection preference rather than a proven problem. Manual joins/N+1 already have canonical DB-001 when actual per-item queries can be demonstrated; do not create a generic document-specific duplicate.

### Chapter 3 — Storage and Retrieval (pp. 67–100)

- **New [DDIA-004](../../../signals/designing-data-intensive-applications/DDIA-004.md):** unprotected contention between heavy analytic scans and latency-sensitive online transactions (pp. 87–91), with explicit same-database exceptions.
- **[DB-005](../../../signals/database/DB-005.md): Supporting Publications only.** Index families, composite layout and workload dependence (pp. 68–86) substantiate plan verification rather than index-by-name rules.
- **[DB-003](../../../signals/database/DB-003.md):** same enrichment counted once above; the book discusses columnar access to a small subset of fact-table columns (pp. 93–96).
- **Rejected/absorbed:** (R6) “always use LSM or always use B-trees” ignores workload-specific read/write and compaction trade-offs; (R7) “all analytics must use a warehouse” is disproportional for small isolated queries; the new signal requires material contention.

### Chapter 4 — Encoding and Evolution (pp. 107–135)

- **New [DDIA-011](../../../signals/designing-data-intensive-applications/DDIA-011.md):** integer precision loss when cross-language JSON readers cannot exactly represent the permitted numeric range (§JSON, XML and binary variants, pp. 110–112). Cross-language typed boundary and round-trip evidence required.
- **[DB-008](../../../signals/database/DB-008.md): substantive enrichment.** Mixed-version persisted read/modify/re-encode can lose fields from newer writer versions; add the old-writer round-trip test (§Data flow through databases, pp. 125–127).
- **[API-036](../../../signals/api/API-036.md): substantive enrichment.** The same underlying unknown-field round-trip mechanism informs the narrower full-replacement API case; distinguish the DB-008 evidence path to avoid duplicate findings.
- **[BE-013](../../../signals/backend/BE-013.md): Supporting Publications only.** Message-flow consumer versioning and schema compatibility (§Message passing data flow, pp. 132–135); existing detection already covers retained messages and replay.
- **Rejected/absorbed:** (R8) mandates for a single serialization format or blanket rejection of schema-on-read ignore interoperability and lifecycle differences; (R9) adding a second general “schema evolution is risky” signal duplicates DB-008/BE-013/API-036 without an independent detection cause.

### Chapter 5 — Replication (pp. 145–186)

- **New [DDIA-005](../../../signals/designing-data-intensive-applications/DDIA-005.md):** read-after-write on an asynchronously lagging follower when the user journey requires self-visibility (§Reading your own writes, pp. 155–158).
- **New [DDIA-006](../../../signals/designing-data-intensive-applications/DDIA-006.md):** switching to a lagging follower regresses a user's previously observed state (§Monotonic reads, pp. 158–159). Different user guarantee from DDIA-005; Figure 5-4 shows the later query returning older state.
- **New [DDIA-007](../../../signals/designing-data-intensive-applications/DDIA-007.md):** LWW silently discards significant concurrent updates (§Handling write conflicts, pp. 164–166; §Detecting concurrent writes, pp. 178–184). No unconditional ban on LWW for replaceable values.
- **New [DDIA-008](../../../signals/designing-data-intensive-applications/DDIA-008.md):** relying on R+W>N as an unconditional linearizable-read guarantee despite sloppy quorums, concurrency and implementation caveats (§Limitations of quorum consistency, pp. 175–177).
- **New [DDIA-009](../../../signals/designing-data-intensive-applications/DDIA-009.md):** an obsolete leader retains effective write authority after failover (§Leader failure: failover, pp. 150–152); verify resource-enforced fencing rather than assuming missing support.
- **New [DDIA-010](../../../signals/designing-data-intensive-applications/DDIA-010.md):** deletion represented only by absence in a multi-writer merge, allowing stale versions to resurrect (§Detecting concurrent writes, pp. 183–186).
- **[BE-010](../../../signals/backend/BE-010.md): Supporting Publications only.** The multi-leader topology example in Figure 5-9 (pp. 168–170) directly supports causal/out-of-order change delivery; BE-010 already diagnoses overwritten projections.
- **Rejected/absorbed:** (R10) “all replication lag, all asynchronous followers, or all multi-leader setups are defects” ignores explicit consistency choices and valid uses. Conflict-preservation and failover issues are reported only when they violate identifiable guarantees.

### Batch completion counts

| Outcome                                             |                                          Distinct records |
| --------------------------------------------------- | --------------------------------------------------------: |
| Chapters audited                                    |                                **5/5** (overall **5/11**) |
| New signals                                         |                            **11** (`DDIA-001`–`DDIA-011`) |
| Existing signals substantively enriched             |                     **3** (`DB-003`, `DB-008`, `API-036`) |
| Existing signals given Supporting Publications only | **5** (`REL-013`, `AR-015`, `DB-005`, `BE-013`, `BE-010`) |
| Rejected proposal clusters                          |                                     **10** (R1–R10 above) |
| Signal files changed                                |                                                    **19** |

### Source fidelity and review risks

- Chapter 1's Figure 1-1 demonstrates cache consistency as an _application-owned guarantee_, not proof all caches need strict consistency.
- Chapter 2's document model comparison assumes limitations of database versions available in 2016; current indexed projections, partial mutations and joins can change the decision. Signals explicitly test the actual engine.
- Chapter 3's discussion of LSM/B-tree performance is a set of context-dependent trade-offs, not universal performance rankings.
- Chapter 4's serialization advice is version-dependent; no recommendation against a specific protocol was converted into a prohibition.
- Chapter 5's quorum and replication consistency caveats are not proof any named database is broken; the required guarantee and actual engine settings must be established.
- Some existing signals may change in concurrent PR branches after this audit; final cross-branch semantic deduplication is required before merge. No user-private PDF is committed.

**Batch 1 was completed at the prior stop boundary.** Batch 2 (Chapters 6–10) was resumed only after the user's `go`; final cross-book review remains deferred until Chapter 11 is complete.

## Editorial constraints and collision checks

- Existing `REL-013` covers mutable cache invalidation; do not duplicate that as a generic cache problem.
- Existing `DB-001` covers true N+1 query behavior; a document-model limitation is not automatically a separate finding.
- Existing `DB-005` covers unverified planner/index assumptions; avoid redundant missing-index labels.
- Existing `DB-008` and `BE-013` cover online schema and event contract compatibility respectively.
- Existing `API-036` covers destructive full-resource replacements; use source-specific enrichment for unknown-field round-trip loss.
- Existing `BE-010` covers out-of-order projection writes; causal-prefix reads are related but not identical.
- Existing `DB-006` covers unprotected read-modify-write; concurrent multi-replica reconciliation needs independent evidence before a narrower finding is justified.
- This audit cannot infer successful CI execution from GitHub connector content reads. Validation results must be stated separately.

## Batch 2 — chapters 6–10 (completed 2026-12-02)

**Result:** 5/5 numbered chapters examined, **14 new signal files**, **2 existing canonical files substantively enriched**, and **9 existing canonical files updated only with this book's Supporting Publications**. In addition, Chapters 8–9 added supporting-publication entries to **4 signals created earlier in this same PR** (DDIA-007, DDIA-008, DDIA-009 and DDIA-017); those four are **not** counted as separate existing-catalog updates. The outcome counts are distinct signal files per batch, not section citations.

### Chapter 6 — Partitioning (pp. 191–208)

- **New [DDIA-012](../../../signals/designing-data-intensive-applications/DDIA-012.md) — Monotonic Partition Key Concentrates Current Writes.** §Partitioning by key range (pp. 193–195) warns that time-leading keys can route most new writes to the newest partition. Check the actual key order, shard-level traffic and range-query requirements before changing it.
- **New [DDIA-013](../../../signals/designing-data-intensive-applications/DDIA-013.md) — Single Hot Entity Defeats Hash-Based Shard Distribution.** §Skewed workloads and relieving hot spots (pp. 196–197): hash placement distributes distinct keys, not load on one key. Unlike DDIA-012, this problem remains even when the key itself is hashed.
- **New [DDIA-014](../../../signals/designing-data-intensive-applications/DDIA-014.md) — Shard Routing Uses Hash Modulo Mutable Node Count.** §How not to do it: hash mod N (pp. 201–202): changing physical node count remaps excessive existing keys. A fixed logical partition count does **not** qualify.
- **New [DDIA-015](../../../signals/designing-data-intensive-applications/DDIA-015.md) — Secondary-Index Query Fans Out Across All Shards Without a Workload Bound.** §Partitioning and secondary indexes (pp. 197–201). Check selective query fan-out and global/local index choice; broad analytical queries are a valid exception.
- **New [DDIA-016](../../../signals/designing-data-intensive-applications/DDIA-016.md) — Failure-Triggered Rebalancing Amplifies Existing Cluster Overload.** §Operations: automatic or manual rebalancing (pp. 204–205), cross-referenced to Chapter 8 §Timeouts and unbounded delays. It concerns rebalancing work amplifying a mistaken failure suspicion, not every automated rebalancer.
- **[REL-014](../../../signals/reliability/REL-014.md): Supporting Publications only.** §Request routing (pp. 205–207) supports dynamic discovery and reassignment of partition owners rather than hardcoded physical member addresses. Existing implementation/exception checks suffice.
- **Rejected/absorbed:** **R11** blanket “hash sharding eliminates hotspots” fails for DDIA-013's skew; **R12** a universal ban on all scatter/gather is too broad for analytical/bounded searches; **R13** requiring either always-automatic or always-manual rebalancing ignores SLA, budgets and coordination design.

### Chapter 7 — Transactions (pp. 213–257)

- **New [DDIA-017](../../../signals/designing-data-intensive-applications/DDIA-017.md) — Cross-Row Write Skew Breaks a Predicate-Based Invariant.** §Preventing write skew and phantoms (pp. 237–242); **Figure 7-8** shows doctors independently leaving an on-call shift even though each transaction saw an acceptable snapshot. The writes target different rows, so a simple lost-update check is insufficient. Detection includes the phantom case where `SELECT FOR UPDATE` returns no row to lock.
- **New [DDIA-018](../../../signals/designing-data-intensive-applications/DDIA-018.md) — Live Database Backup Mixes Incompatible Committed Snapshots.** §Snapshot isolation and repeatable read (pp. 228–230) explains that long-running backups may preserve mutually inconsistent versions if writes continue without a consistent snapshot. Unlike DB-012, this concerns a **restorable backup**, not an assembled runtime query result.
- **[DB-006](../../../signals/database/DB-006.md): Supporting Publications only.** §Preventing lost updates (pp. 233–236), including conditional writes and engine-specific behavior of compare-and-set.
- **[DB-012](../../../signals/database/DB-012.md): Supporting Publications only.** §Snapshot isolation and read skew (pp. 228–232) supports its already-documented inconsistent split-query case.
- **[DB-014](../../../signals/database/DB-014.md): Supporting Publications only.** §Single-object and multi-object operations (pp. 219–223) supports single-business-invariant multi-write atomicity.
- **[SQLA-005](../../../signals/sql-antipatterns/SQLA-005.md): Supporting Publications only.** §The need for multi-object transactions (pp. 222–223) supports preserving required cross-record references under concurrent changes.
- **[BE-014](../../../signals/backend/BE-014.md): Supporting Publications only.** §Serializable snapshot isolation (pp. 252–257) supports full-transaction retry rather than retrying only an individual query.
- **Rejected/absorbed:** **R14** “transactions are always required/always harmful” is a contextual technology trade-off; **R15** ordinary same-row lost update is already DB-006; **R16** missing simple business-key uniqueness is already SQLA-003, while DDIA-017 concerns a different, broader predicate-isolation failure; **R17** equating all snapshot-isolated transactions with serializability would generate incorrect rules.

### Chapter 8 — The Trouble with Distributed Systems (pp. 265–302)

- **New [DDIA-019](../../../signals/designing-data-intensive-applications/DDIA-019.md) — Elapsed-Time Logic Uses Adjustable Wall-Clock Timestamps.** §Monotonic vs. time-of-day clocks (pp. 279–280): a clock that can jump is unsuitable for measuring elapsed durations; civil-time scheduling is an explicit exception.
- **New [DDIA-020](../../../signals/designing-data-intensive-applications/DDIA-020.md) — Causal Event Order Is Inferred from Unsynchronized Host Clocks.** §Timestamps for ordering events (pp. 282–285), **Figure 8-3**, shows a causally later update carrying a smaller timestamp. The signal covers causally ordered decisions, not approximate audit-log sorting. Distinguish specific LWW and event-projection findings.
- **[BE-001](../../../signals/backend/BE-001.md): substantively enriched.** §Unreliable Networks (pp. 269–272) explains why an unanswered request has unknown effects. Chapter 10's batch replay philosophy motivates an added test for side-effecting retryable tasks (no duplicate batch-retry signal).
- **[BE-005](../../../signals/backend/BE-005.md): Supporting Publications only.** §Detecting faults and Timeouts (pp. 272–275), on bounded remote waits.
- **DDIA-007:** new secondary source reference for LWW under unsynchronized wall clocks (pp. 282–285); no new LWW duplicate.
- **DDIA-009:** added the lease/process-pause and fencing-token mechanism (pp. 291–295). An expired process's _belief_ that it owns a lock cannot substitute for fencing at the protected resource.
- **DDIA-016:** Chapter 8's overly short failure timeouts reinforce the earlier Ch. 6 rebalancing-cascade mechanism; one signal file remains canonical.
- **Rejected/absorbed:** **R18** unanswered RPC does not prove nonexecution; existing BE-001 already covers ambiguous side effects; **R19** a distributed lock's mere existence or an unexpired-looking local lease does not prove safe exclusive writes (DDIA-009); **R20** Byzantine adversarial protocols are not universally required when the book explicitly assumes faulty but honest nodes.

### Chapter 9 — Consistency and Consensus (pp. 311–363)

- **New [DDIA-021](../../../signals/designing-data-intensive-applications/DDIA-021.md) — Two-Phase Commit Coordinator Has No Recoverable Decision Log.** §Distributed transactions in practice (pp. 350–354): prepared participants can hold locks while the coordinator cannot recover its commit decision. This is narrower than a general single control-plane node failure and requires an actual 2PC recovery need.
- **[SQLA-003](../../../signals/sql-antipatterns/SQLA-003.md): Supporting Publications only.** §Constraints and uniqueness guarantees (pp. 320–322) supports its canonical database-enforced domain uniqueness mechanism rather than a duplicate distributed-username signal.
- **[REL-016](../../../signals/reliability/REL-016.md): Supporting Publications only.** §Limitations of distributed transactions (pp. 350–354) on a nonredundant coordinator as a critical single point of failure, while DDIA-021 covers recovery of prepared outcomes.
- **DDIA-008:** secondary source reference to §Implementing linearizable systems (pp. 323–326), explaining why quorum reads do not generically imply strong recency.
- **DDIA-009:** secondary source reference to §Locking and leader election (pp. 320–321) for actual exclusivity/fencing.
- **DDIA-017:** secondary source reference to §Constraints and uniqueness (pp. 320–322) for cross-shard predicate decisions.
- **Rejected/absorbed:** **R21** mandatory linearizability for every read would ignore valid causal/eventual models; **R22** conceptual consensus algorithm descriptions are not independently inspectable defects, and a proposed homemade consensus solution is not itself an Iron Bro signal.

### Chapter 10 — Batch Processing (pp. 377–416)

- **New [DDIA-022](../../../signals/designing-data-intensive-applications/DDIA-022.md) — Consumers Observe Partially Produced Batch Results.** §MapReduce job execution and §Output of batch workflows (pp. 387–390, 398–402). Publish complete immutable dataset versions or an equivalent atomic checkpoint; incremental streams that intentionally expose intermediate state are exceptions.
- **New [DDIA-023](../../../signals/designing-data-intensive-applications/DDIA-023.md) — Replayed Dataflow Stage Uses Non-Deterministic External Inputs.** §Materialization of intermediate state (pp. 407–411). Retry can recompute different partitions from mutable external data, unseeded random values or wall time while retaining incompatible downstream state. Reproducibility requirements are essential.
- **New [DDIA-024](../../../signals/designing-data-intensive-applications/DDIA-024.md) — Skewed Grouping Key Serializes Distributed Batch Completion.** §Handling skew (pp. 393–396). Distinct from DDIA-013's live single-key hotspot: this concerns an oversized batch reducer that delays downstream completion.
- **New [DDIA-025](../../../signals/designing-data-intensive-applications/DDIA-025.md) — Map-Side Join Assumes Incompatible Partitioning or Sort Order.** §Map-side joins (pp. 396–398). Local joins require matching partitions/hash rules, and merge joins additionally require compatible sort order. A planner that validates and compensates for layout is an exception.
- **[PERF-003](../../../signals/performance/PERF-003.md): substantive enrichment.** §Reduce-side joins and grouping (pp. 391–393) supplies a concrete large-scale, per-input remote lookup diagnosis and batch/snapshot join alternative; no new generic N+1 RPC signal.
- **[BE-001](../../../signals/backend/BE-001.md):** additional retryable batch-task detection was added and counted **once** under Chapter 8; intentional replay must be reconciled with external effects.
- **Rejected/absorbed:** **R23** universal MapReduce, Spark, Flink or Unix-pipeline prescriptions are engine preferences; **R24** per-record network lookups already fit PERF-003's chatty remote access root cause; **R25** nondeterminism alone is not a defect without a conflicting replay/consistency contract.

### Batch 2 totals and independent verification points

| Outcome                                                          |                                                                               Distinct files (batch 2) |
| ---------------------------------------------------------------- | -----------------------------------------------------------------------------------------------------: |
| Chapters examined                                                |                                                            **5/5** (overall **10/11** in supplied PDF) |
| New signal files                                                 |                                                                         **14** (`DDIA-012`–`DDIA-025`) |
| Existing files substantively enriched                            |                                                                           **2** (`BE-001`, `PERF-003`) |
| Existing files updated with source references only               | **9** (`REL-014`, `DB-006`, `DB-012`, `DB-014`, `SQLA-003`, `SQLA-005`, `BE-014`, `BE-005`, `REL-016`) |
| Additional references/enrichment within earlier new DDIA signals |                        **4** (`DDIA-007`, `DDIA-008`, `DDIA-009`, `DDIA-017`), not counted as existing |
| Rejected/absorbed proposal clusters                              |                                                                                       **15** (R11–R25) |
| Distinct newly touched signal files in this batch                |                                                                                                 **25** |

**Source/technical caution:** The uploaded PDF was compiled in July 2016; product/version-specific implementation details (partitioning, read isolation, join planners, managed coordination and failover) must be verified against the reviewed repository's actual database/engine/runtime before reporting a finding. The signals preserve valid counterexamples and do not claim to describe observed incidents.

**Validation limits:** Content and citation structure can be inspected through the GitHub connector; this does not substitute for local build/CI results. Final cross-PR semantic reconciliation and authoritative schema validation are still required before the PR is marked ready.

## Batch 3 — Chapter 11: Stream Processing (completed 2026-12-02)

The user-supplied Sixth Early Release's final numbered chapter begins at PDF page 447 / printed page 425 and continues through its chapter summary on printed pp. 463–464. Its substantial sections cover transmitting event streams, broker delivery semantics, log-based streams, databases and change capture, event sourcing, stream joins/windowing, and fault tolerance. The results below reflect direct inspection of the chapter text and illustrative figures.

### New signals (9)

| Signal                                                                                                                                                        | Source mechanism and concrete review distinction                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [DDIA-026](../../../signals/designing-data-intensive-applications/DDIA-026.md) — Uncoordinated Dual Writes Diverge Across Primary and Derived Stores          | **Figure 11-4, p. 438:** two concurrent writers leave the primary database at B and the search index at A because each store sees a different write order. Also consider a partial commit. Distinct from independent ownership (AR-015), simple out-of-order consumer updates (BE-010), and atomic changes inside one DB (DB-014). |
| [DDIA-027](../../../signals/designing-data-intensive-applications/DDIA-027.md) — Required Stream Replay Exceeds Available Broker Retention                    | **Consumer offsets and Disk space usage, pp. 435–436:** a consumer that falls behind deleted log segments cannot replay required changes. Check supported recovery horizon, durable snapshots and archived logs; best-effort telemetry may accept loss.                                                                            |
| [DDIA-028](../../../signals/designing-data-intensive-applications/DDIA-028.md) — Event-Sourced History Is Compacted as Replaceable State                      | **Event sourcing, pp. 442–444:** a domain event describes a fact/operation rather than necessarily replacing prior value; CDC latest-value compaction must not silently destroy required event histories. Full-state CDC compaction and deliberate snapshot/archival policy are legitimate exceptions.                             |
| [DDIA-029](../../../signals/designing-data-intensive-applications/DDIA-029.md) — Processing-Time Windows Misstate Event-Time Activity                         | **Figure 11-7, pp. 453–454:** a consumer's restart creates fake traffic spikes under processing-time buckets, although source events arrived steadily. Appropriate processing-time metrics are not defects.                                                                                                                        |
| [DDIA-030](../../../signals/designing-data-intensive-applications/DDIA-030.md) — Late Event Handling Silently Violates Finalized Window Accuracy              | **Knowing when you're ready, pp. 454–456:** straggler events arrive after window finality and need an explicit allowed-lateness/retraction/drop policy. Unlike DDIA-029, the window may already use the correct event-time timestamp.                                                                                              |
| [DDIA-031](../../../signals/designing-data-intensive-applications/DDIA-031.md) — Stream-Table Enrichment Uses Wrong Historical State Version                  | **Time-dependence of joins, pp. 458–460:** current reference values can retrospectively change required as-of-event-time enrichment; distinguish intentionally current-value lookup and generic batch nondeterminism (DDIA-023).                                                                                                   |
| [DDIA-032](../../../signals/designing-data-intensive-applications/DDIA-032.md) — Stream Checkpoint Advances Input Position Without Recoverable Operator State | **Fault tolerance and Rebuilding state after a failure, pp. 460–462:** advancing consumer offsets before durable window/join state creates unrecoverable gaps. Separate this from duplicate _external_ side effects (BE-009) and source-log expiration (DDIA-027).                                                                 |
| [DDIA-033](../../../signals/designing-data-intensive-applications/DDIA-033.md) — Required Personal-Data Erasure Cannot Reach Immutable Event Copies           | **Limits of immutability, pp. 447–448:** the book explicitly cautions that append-only logs and backups may retain data that must be deleted. Requires an _actual_ retention/erasure obligation; distinct from preventing unnecessarily broad event payloads (SE-023).                                                             |
| [DDIA-034](../../../signals/designing-data-intensive-applications/DDIA-034.md) — Independent Event Consumers Accidentally Share Work-Queue Delivery           | **Figure 11-1, pp. 430–431:** load balancing delivers a message to one competing consumer, whereas fan-out reaches each logically independent subscriber. Shared processing workers for a single function are legitimate.                                                                                                          |

### Canonical existing signals substantively enriched (6)

- **[AR-029](../../../signals/architecture/AR-029.md)** — broker publication, acknowledgement and consumer-offset boundaries (pp. 431–432, 435–436, 460–462). Clarify that acking before durable processing may skip an event; external duplicates belong to BE-009, operator-state gaps to DDIA-032.
- **[DB-009](../../../signals/database/DB-009.md)** — CDC bootstrap must pair initial consistent snapshot with the exact matching change-log offset (pp. 439–441). The existing backfill signal already covers missing/changed records, so a separate CDC snapshot-gap signal was rejected.
- **[BE-009](../../../signals/backend/BE-009.md)** — duplicated side effects after broker redelivery and limits of framework exactly-once with external sinks (pp. 431–432, 460–462); no new generic “exactly once” signal.
- **[REL-006](../../../signals/reliability/REL-006.md)** — required bounds on stream-stream/session-join state and safe cleanup for unmatched events (pp. 457–459). The established persistent-state-growth record already supplies the root cause.
- **[API-028](../../../signals/api/API-028.md)** — command validation versus accepted immutable business events (pp. 443–444). Accepted domain state transitions must preserve preconditions, but tentative/pending workflows are valid.
- **[REL-013](../../../signals/reliability/REL-013.md)** — materialized views fed by multiple mutable tables must incorporate relevant updates from all inputs, not just the obvious event stream (pp. 451, 458–459).

### Canonical existing signals — Supporting Publications only (4, per-batch)

- **[BE-010](../../../signals/backend/BE-010.md)** — Figure 11-2 (pp. 431–432) demonstrates delayed redelivery changing processing order. Already cited in Batch 1, so do not count as a new distinct cumulative existing file.
- **[BE-012](../../../signals/backend/BE-012.md)** — Figure 11-3 (pp. 433–435) supports per-partition ordering boundaries, already covered by the record's version/partition checks.
- **[REL-019](../../../signals/reliability/REL-019.md)** — recovery of stream operator state via replication, snapshots or replay (§Rebuilding state after a failure, p. 462). Existing signal sufficiently covers lost volatile workflow state.
- **[PERF-003](../../../signals/performance/PERF-003.md)** — per-event remote lookup in stream-table joins (pp. 457–458) supports the existing chatty network access mechanism; this file was already substantively enriched in Batch 2.

**Additional source attribution to two earlier new DDIA files:** DDIA-010 (tombstone/delete representation in log compaction, p. 441); DDIA-023 (nondeterministic cross-stream interleaving and replay, pp. 459–462). These are not newly created signals or independent canonical enrichments.

### Screened and rejected / absorbed candidates (11; R26–R36)

- **R26:** “Every event must have durable guaranteed delivery” contradicts the chapter's explicitly valid best-effort sensor/telemetry workloads (pp. 427–429).
- **R27:** “Always use append-only log brokers instead of work queues” ignores independent task scheduling and queue acknowledgements (pp. 430–435, 463).
- **R28:** “Message ack/offset always constitutes processed business work” is already covered by AR-029, with a narrower operator-state problem in DDIA-032.
- **R29:** “Stream framework exactly-once eliminates all duplicate external effects” collapses to BE-009's existing external idempotency mechanism; the book warns about this (pp. 460–462).
- **R30:** “All events require one global order” contradicts independent-key parallelism; BE-012 already covers the case where _related_ events need partition order.
- **R31:** “A new derived database can safely begin CDC from the latest offset after a standalone dump” is already a specific backfill/CDC gap covered by DB-009.
- **R32:** “Every stream join needs a new unbounded-state signal” would duplicate REL-006; valid windows and watermark rules are now present in that canonical record.
- **R33:** “Every materialized view must update synchronously with the primary DB” ignores acceptable, bounded eventual consistency; REL-013 and DDIA-026 have conditional consistency and propagation gates.
- **R34:** “All commands are final events at first receipt” contradicts the command-versus-accepted-event distinction; API-028 covers validated state transitions and explicit pending alternatives.
- **R35:** “Every event log must retain all records permanently” ignores compaction for full-state CDC, replay snapshots and data-erasure needs; DDIA-027, DDIA-028 and DDIA-033 distinguish these contracts.
- **R36:** “Exact stream aggregation always beats approximate statistics” is a performance/cost choice, not a universally inspectable failure; the book explicitly permits bounded approximate algorithms (pp. 450–451).

### Batch 3 totals

| Outcome                                                                  |                                    Files |
| ------------------------------------------------------------------------ | ---------------------------------------: |
| Chapters completed                                                       | **1/1** (the supplied PDF now **11/11**) |
| New DDIA signals                                                         |                 **9**, DDIA-026–DDIA-034 |
| Canonical existing files substantively enriched                          |                                    **6** |
| Canonical existing files with publication attribution only in this batch |                                    **4** |
| Earlier new DDIA files with extra Chapter 11 sources                     |                                    **2** |
| Rejected/absorbed candidate clusters                                     |                         **11** (R26–R36) |

## Final cross-book PR audit (December 2, 2026)

### Coverage, distinct-file totals and deduplication

| Measure                                                                  |                                                                                                                                  Total |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------: |
| Supplied book chapters reviewed                                          |                                                                                                                              **11/11** |
| New distinct signal files                                                |                                                                                                    **34** (DDIA-001–DDIA-034, no gaps) |
| Existing canonical signals substantively enriched at least once          |                                  **11** (DB-003, DB-008, API-036, BE-001, PERF-003, AR-029, DB-009, BE-009, REL-006, API-028, REL-013) |
| Existing canonical signals with only publication additions across the PR | **15** (AR-015, BE-010, BE-012, BE-013, BE-014, BE-005, DB-005, DB-006, DB-012, DB-014, REL-014, REL-016, REL-019, SQLA-003, SQLA-005) |
| Distinct changed signal files                                            |                                                                                                                                 **60** |
| Audit documents                                                          |                                                                                                                       **1**, this file |
| Total expected PR files                                                  |                                                                                                                                 **61** |
| Rejected or absorbed candidate clusters (book-wide)                      |                                                                          **36** (R1–R36; groupings, not count of individual sentences) |

**Deduplication controls:** DDIA-026 (cross-store dual writes) versus AR-015/DB-014/BE-010; DDIA-027 (retention horizon) versus AR-029 (recovery delivery) and DDIA-032 (operator state); DDIA-028 (semantic event-history loss) versus CDC compaction and DDIA-027; DDIA-029 (incorrect time axis) versus DDIA-030 (late arrivals to valid event-time windows); DDIA-031 (incorrect as-of lookup) versus DDIA-023 (general replay nondeterminism); DDIA-033 (verified erasure lifecycle) versus SE-023 (unnecessary sensitive event payload). Domain-specific entries have different evidence and remediation gates; issue only one finding per underlying confirmed cause.

### Source fidelity

- The **actual supplied PDF** is the **Sixth Early Release, July 11, 2016**, created on that date and containing **491 PDF pages**; file naming referring to “2017” is not a verified edition label. The 2017 published edition has an additional twelfth chapter not included in this file. No coverage of unseen Chapter 12 is claimed.
- All book references in new DDIA records identify the 2016 early release and refer to actual chapter sections with **printed** page labels. The publisher link identifies the book but does not assert identical pagination.
- Illustrations were independently inspected: **Figure 11-1 (p. 431, delivery fan-out)**; **Figure 11-2 (p. 432, reordering after redelivery)**; **Figure 11-4 (p. 438, divergent cross-store writes)**; **Figure 11-7 (p. 454, processing-time artifacts)**. Figures are evidence for the relevant mechanisms, not proof that all systems using those technologies fail.
- No user-uploaded copyrighted book PDF is committed. Supporting Publications use a concise bibliography with the book URL and contextual section references.

### Structural/editorial check

- Reviewed the complete PR patch, **61 files / 60 signal files**, including **34 new unique sequential IDs**, all with required YAML attributes, recognized category values, valid publication URLs, Problem/Consequences/Detection/Remediation/Exceptions sections and source citations.
- Checked substantive overlap against canonical related records (notably BE-009, BE-010, BE-012, AR-015, AR-029, DB-009, DB-014, REL-006, REL-013, REL-019, API-028, PERF-003). Enriched canonical signals rather than reissuing their findings.
- Signal heuristics remain conditional; no finding is claimed for an actual customer codebase without source and context evidence.
- **Validation limitation:** Structural review through the connected GitHub API is not executable YAML/schema parsing, npm CI or a real code-review replay. GitHub did not expose passing checks for the PR head. The container cannot resolve GitHub for a local checkout. Before ready-for-review/merge, run the repository's available formatter/schema/content validation (if any) and check PR mergeability and current branch protections. No green checks are claimed.
- **Review comments:** inspect live PR review and discussion state separately at final status time; no historical comments inferred.

### Completion decision

The **supplied 11-chapter PDF has been fully processed in one draft PR**, with new records, canonical enrichment and source references. No next chapters remain _in this source_. The final 2017 book's Chapter 12 would require that distinct source to be provided or verified; it is not silently treated as reviewed. Leave the PR **Draft** pending actual executable checks and any integration/review decisions. Do not merge without the user's explicit authorization.
