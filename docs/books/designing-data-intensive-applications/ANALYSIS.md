# Designing Data-Intensive Applications — signal extraction audit

## Bibliography and source fidelity

- **Author:** Martin Kleppmann.
- **Work:** *Designing Data-Intensive Applications: The Big Ideas Behind Reliable, Scalable, and Maintainable Systems*.
- **Supplied source:** O'Reilly Media **Sixth Early Release (July 11, 2016)**, 491 PDF pages (copyright 2016). This is **not** the final March 2017 first edition.
- **Publisher's first-edition book page (reference URL, not a claim of identical source pagination):** https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/
- **Printed page labels and section names below refer only to the supplied early-release PDF.** The missing final chapter is neither silently inferred nor reported as analyzed.
- **Repository base:** `master`, not the old `main` snapshot. Dedicated branch `content/designing-data-intensive-applications-2016`. One draft PR for all batches.
- **Method:** inspect every chapter, identify repository-visible code/config/schema/test decisions and their causal mechanisms; compare against canonical records before adding source-specific supporting publications. Book design choices are not universal rules. Each count below is per distinct signal document, not per topic mention.

## Complete contents and progress (supplied PDF)

| Batch | Chapter | Source's title | Printed pages | Status |
| --- | ---: | --- | --- | --- |
| 1 | 1 | Reliable, Scalable and Maintainable Applications | 1–20 | Analyzed; committed |
| 1 | 2 | Data Models and Query Languages | 25–62 | Analyzed; committed |
| 1 | 3 | Storage and Retrieval | 67–100 | Analyzed; committed |
| 1 | 4 | Encoding and Evolution | 107–135 | Analyzed; committed |
| 1 | 5 | Replication | 145–186 | Analyzed; committed |
| 2 | 6 | Partitioning | 191–208 | Not started |
| 2 | 7 | Transactions | 213–257 | Not started |
| 2 | 8 | The Trouble with Distributed Systems | 265–302 | Not started |
| 2 | 9 | Consistency and Consensus | 311–363 | Not started |
| 2 | 10 | Batch Processing | 377–416 | Not started |
| 3 | 11 | Stream Processing | 425–462 | Not started |

**Source limitation:** The early-release contents end with Chapter 11, not with Chapter 12 of the final first edition; a review of this PDF cannot certify final-edition coverage.

## Batch 1 — chapters 1–5 (completed 2026-12-02)

**Result:** 5/5 chapters examined; **11 new signal files**, **3 substantively enriched canonical records**, **5 canonical records updated with Supporting Publications only**. Ten nonqualifying/overlapping *proposal clusters* were rejected or absorbed (counted by mechanism, not number of mentions in the book). These counts are distinct changed files. All source citations refer to the supplied 2016 Sixth Early Release, not unverified pages in the 2017 edition.

### Chapter 1 — Reliable, Scalable and Maintainable Applications (pp. 1–20)
- **New [DDIA-001](../../../signals/designing-data-intensive-applications/DDIA-001.md):** calculating an alleged *global* p95/p99 by averaging local quantiles; the book (pp. 12–14) explicitly warns against such aggregation. Detection examines the actual metrics transformation and its claim, not the presence of a percentile chart.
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

| Outcome | Distinct records |
| --- | ---: |
| Chapters audited | **5/5** (overall **5/11**) |
| New signals | **11** (`DDIA-001`–`DDIA-011`) |
| Existing signals substantively enriched | **3** (`DB-003`, `DB-008`, `API-036`) |
| Existing signals given Supporting Publications only | **5** (`REL-013`, `AR-015`, `DB-005`, `BE-013`, `BE-010`) |
| Rejected proposal clusters | **10** (R1–R10 above) |
| Signal files changed | **19** |

### Source fidelity and review risks

- Chapter 1's Figure 1-1 demonstrates cache consistency as an *application-owned guarantee*, not proof all caches need strict consistency.
- Chapter 2's document model comparison assumes limitations of database versions available in 2016; current indexed projections, partial mutations and joins can change the decision. Signals explicitly test the actual engine.
- Chapter 3's discussion of LSM/B-tree performance is a set of context-dependent trade-offs, not universal performance rankings.
- Chapter 4's serialization advice is version-dependent; no recommendation against a specific protocol was converted into a prohibition.
- Chapter 5's quorum and replication consistency caveats are not proof any named database is broken; the required guarantee and actual engine settings must be established.
- Some existing signals may change in concurrent PR branches after this audit; final cross-branch semantic deduplication is required before merge. No user-private PDF is committed.

**Next:** Batch 2 covers Chapters 6–10 on the same draft PR. Stop here until the user says `go`; after the final batch re-audit the entire book and the actual PR diff.

## Editorial constraints and collision checks

- Existing `REL-013` covers mutable cache invalidation; do not duplicate that as a generic cache problem.
- Existing `DB-001` covers true N+1 query behavior; a document-model limitation is not automatically a separate finding.
- Existing `DB-005` covers unverified planner/index assumptions; avoid redundant missing-index labels.
- Existing `DB-008` and `BE-013` cover online schema and event contract compatibility respectively.
- Existing `API-036` covers destructive full-resource replacements; use source-specific enrichment for unknown-field round-trip loss.
- Existing `BE-010` covers out-of-order projection writes; causal-prefix reads are related but not identical.
- Existing `DB-006` covers unprotected read-modify-write; concurrent multi-replica reconciliation needs independent evidence before a narrower finding is justified.
- This audit cannot infer successful CI execution from GitHub connector content reads. Validation results must be stated separately.

## Future batches

- Batch 2: Chapters 6–10 in this same PR. Stop and report after completing these five.
- Batch 3: Chapter 11 and final cross-book review, with unresolved source-version limitations clearly documented. No merge without owner authorization.
