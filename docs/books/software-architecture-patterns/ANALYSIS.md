# Software Architecture Patterns — Iron Bro signal extraction and coverage

## Source and methodology

- **Publication:** Mark Richards, *Software Architecture Patterns: Understanding Common Architecture Patterns and When to Use Them*, O'Reilly Media, first edition, February 2015, ISBN **978-1-491-92424-2** in the supplied PDF. The first-edition PDF records a third release/revision dated June 22, 2017.
- **Publisher reference:** https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ (O'Reilly's online listing of the same report uses another electronic ISBN).
- **Source analyzed:** user-supplied 54-page PDF, including diagrams in Chapters 1–5 and the Appendix A comparison chart; printed page numbers below.
- **Review target:** `master` catalog plus checks against open content PR branches. Work is isolated to `content/software-architecture-patterns`, draft PR #48.
- **Approach:** five consecutive numbered chapters in one batch (the whole book). Identify repository-observable engineering weaknesses; test scope, contracts, exception cases and correct remediation before introducing signals. Architecture styles, numeric pattern ratings and author preferences are *not* categorical defects.
- **Attribution:** all new and changed signals cite the book in the canonical `supportingPublications: [{title, link}]` YAML section with the relevant chapter/printed pages.

## Complete table of contents and coverage

| Part | Source's sections | Printed pages | Status / result |
| --- | --- | --- | --- |
| Introduction | Introduction | v–vi | Analyzed: ambiguous architecture/Big Ball of Mud evidence; AR-006 |
| 1. Layered Architecture | Pattern Description; Key Concepts; Pattern Example; Considerations; Pattern Analysis | 1–9 | Analyzed: AR-026, AR-027; AR-006 |
| 2. Event-Driven Architecture | Mediator Topology; Broker Topology; Considerations; Pattern Analysis | 11–19 | Analyzed: AR-028, AR-029, AR-030; cross-PR overlap |
| 3. Microkernel Architecture | Pattern Description; Pattern Examples; Considerations; Pattern Analysis | 21–26 | Analyzed: AR-031; AR-005 |
| 4. Microservices Architecture Pattern | Pattern Description; Pattern Topologies; Avoid Dependencies and Orchestration; Considerations; Pattern Analysis | 27–35 | Analyzed: AR-030, AR-032; cross-PR overlap |
| 5. Space-Based Architecture | Pattern Description; Pattern Dynamics; Considerations; Pattern Analysis | 37–44 | Analyzed: AR-033, AR-034 |
| Appendix A. Pattern Analysis Summary | Cross-pattern comparison chart and selection considerations | 45–46 | Analyzed: no independent signal; context-specific ratings |

## Findings by chapter

### Introduction — Architectural responsibility ambiguity

Richards describes the risk of an organically developed collection of modules with unclear roles and interactions (the Big Ball of Mud). Existing **AR-006 (Architectural Inconsistency)** was strengthened to check whether component responsibilities and access rules are actually inferable from code, rather than merely requiring a formal architecture document. **No additional generic “Big Ball of Mud” signal**: it would duplicate the underlying repository-observable cues of responsibility, cohesion and inconsistency. Lack of a formal diagram is not sufficient to declare failure.

### Chapter 1 — Layered Architecture

- **New [AR-026](../../../signals/architecture/AR-026.md), Architecture Sinkhole:** trace representative requests to locate redundant pass-through layers. The book's approximate 80/20 ratio is expressly *not* a required numerical threshold.
- **New [AR-027](../../../signals/architecture/AR-027.md), Undocumented Layer Access Bypass:** assess actual layer responsibilities and policy before flagging a direct call. Deliberately open layers, CQRS projections and thin architectures remain valid exceptions.
- **Existing AR-006 enriched** with practical boundary/role investigation and Supporting Publications.
- **Rejected separate candidates:** merely having a monolith, not using a specific number of tiers, or a layer being intentionally open. The comparative scores in Pattern Analysis are context-dependent.

### Chapter 2 — Event-Driven Architecture

- **New [AR-028](../../../signals/architecture/AR-028.md):** mediator accumulates substantive event-processor business logic rather than coordinating independent steps.
- **New [AR-029](../../../signals/architecture/AR-029.md):** critical event paths lack a deliberate broker/consumer failure strategy.
- **New [AR-030](../../../signals/architecture/AR-030.md):** a genuinely atomic invariant is split across asynchronous components without appropriate consistency, compensation or reconciliation.
- **Deferred overlap — not duplicated:** event consumer idempotency (**BE-009**, pending PR #42), out-of-order projection (**BE-010**, pending PR #42), and breaking event schema changes (**BE-013**, pending PR #42). This book supports the general event-contract versioning concern. Once PR #42 is merged, add this book's Chapter 2 citation to BE-013 in the canonical signal; no misleading edit is claimed in PR #48.
- **Rejected:** treating the broker or mediator topology as inherently inferior; claiming all distributed processes require a single ACID transaction. The complex BPM versus simple integration-hub distinction is a trade-off, not an automatic code smell.

### Chapter 3 — Microkernel Architecture

- **New [AR-031](../../../signals/architecture/AR-031.md):** plugin-specific code leaks into the host core or into peer plugins, defeating promised isolation.
- **Existing [AR-005](../../../signals/architecture/AR-005.md)** received Supporting Publications only, because the text's core/extension separation reinforces its existing decomposition concept without warranting the same problem twice.
- **Deferred overlap:** plugin/core contract compatibility and independently evolving binaries are relevant to **AR-025** in pending PR #35, rather than an additional general contract-versioning signal here.
- **Rejected:** prescriptive advice to use plugins for every product or to demand strict independence even where documented foundational plugin dependencies are intentional.
- **Source quality note:** Chapter 3's Considerations text appears to say “microservices architecture” while the surrounding passage discusses embedded microkernel/plugins. Attribution and signal logic use the actual microkernel explanation, not the apparent terminology slip.

### Chapter 4 — Microservices Architecture Pattern

- **New [AR-032](../../../signals/architecture/AR-032.md):** overfragmentation creates chatty synchronous cross-service dependencies or application-UI workflow ownership.
- **AR-030** also applies where distributed services split an operation that requires atomic consistency.
- **Deferred overlap:** forced replacement of unrelated deployable units is addressed in pending **AR-024** (Clean Architecture branch / pending #31 also uses AR-024 independently); runtime version compatibility is in pending PR #35 **AR-025**. The concurrent branches already have an **AR-024 ID collision**, so this PR deliberately starts at AR-026 and does not resolve their separate conflict.
- **Rejected / corrected for modern context:** the book's suggestion to use a shared database to avoid interservice calls is *not* promoted to a universal remedy; it can create ownership and deployment coupling. Likewise, no blanket rule forbids service orchestration, shared infrastructure or synchronous calls.

### Chapter 5 — Space-Based Architecture

- **New [AR-033](../../../signals/architecture/AR-033.md):** adding web/app replicas does not remove a measured shared persistence bottleneck.
- **New [AR-034](../../../signals/architecture/AR-034.md):** an in-memory grid replicates too much inactive data relative to a justified per-node resource budget.
- **Not a separate signal:** near-infinite scalability is the author's optimistic architecture description, not a testable guarantee; asynchronous replication does not alone prove incorrect data ordering. A concrete out-of-order event application mechanism is already pending **BE-010** in PR #42.
- **Rejected:** declaring that every centralized database must be replaced, every application must use in-memory grids, or every replicated dataset is too large.

### Appendix A — Pattern Analysis Summary

Reviewed the book's scoring matrix comparing agility, deployment, testability, performance, scalability and ease of development across architecture styles. These comparative indicators help raise hypotheses for further measurement but cannot identify defects without repository or operational evidence. **No new signal.**

## Actual repository changes

### Nine new signals

| ID | Title | Primary book material |
| --- | --- | --- |
| [AR-026](../../../signals/architecture/AR-026.md) | Architecture Sinkhole from Pass-Through Layers | Ch. 1 |
| [AR-027](../../../signals/architecture/AR-027.md) | Undocumented Layer Access Bypass | Ch. 1 |
| [AR-028](../../../signals/architecture/AR-028.md) | Event Mediator Performs Processor Business Logic | Ch. 2 |
| [AR-029](../../../signals/architecture/AR-029.md) | Missing Failure Strategy for Asynchronous Messaging | Ch. 2, Ch. 4 |
| [AR-030](../../../signals/architecture/AR-030.md) | Atomic Business Operation Split Across Independent Event Processors | Ch. 2, Ch. 4 |
| [AR-031](../../../signals/architecture/AR-031.md) | Plugin Extensions Leak into Core Responsibilities | Ch. 3 |
| [AR-032](../../../signals/architecture/AR-032.md) | Microservice Granularity Forces Chatty Request Orchestration | Ch. 4 |
| [AR-033](../../../signals/architecture/AR-033.md) | Tier Scale-Out Leaves a Shared Persistence Bottleneck | Ch. 5 |
| [AR-034](../../../signals/architecture/AR-034.md) | Inactive Data Replicated Across Every In-Memory Processing Unit | Ch. 5 |

### Existing signals updated

- **Substantive enrichment:** [AR-006](../../../signals/architecture/AR-006.md) — verified architectural responsibility/boundary detection and source attribution (Introduction, Ch. 1).
- **Supporting Publications only:** [AR-005](../../../signals/architecture/AR-005.md) — host/extension separation as evidence of meaningful decomposition (Ch. 3).

### Semantic deduplication, rejected and deferred

- **2 already-cataloged topics routed to existing master signals:** AR-005, AR-006.
- **5 cross-PR collision classes deliberately not reintroduced:** consumer idempotency (BE-009); order-sensitive event projections (BE-010); breaking event schemas (BE-013); tightly linked deployment units (AR-024); runtime version compatibility (AR-025). Pending signals remain outside this PR; source attribution follow-ups are explicit.
- **6 groups of unjustified universal prescriptions excluded:** mandated architecture style; formal layering/count of layers or 80/20 rule; always use plugin architectures; ban service orchestration; shared-database-as-universal-microservices-remedy; unconditional in-memory-grid scalability claims.
- **Not counted as a new signal:** general Big Ball of Mud (existing AR-005/AR-006 cues), every message published without a subscriber (legitimate loose coupling), generic async replication latency absent a violated consistency contract, performance risk inferred from a particular pattern label alone.

## Validation and limits

- All five numbered chapters, introduction and appendix examined; each new signal has an accountable book reference, concrete repository-investigation criteria, consequences, remediation and explicit exceptions.
- Current PR changes touch only `signals/architecture/` and this document; no unrelated PR branch is modified.
- The source is from 2015: strict antipathy to cross-service choreography, shared database as preferred coupling avoidance, fixed 80/20 rules and near-infinite scalability claims are treated as contextual or outdated.
- Other active PRs can still introduce semantic overlap or IDs before integration. Especially **AR-024** is already disputed across two open branches; reconcile during integration without renumbering historical stable IDs silently.
- Automated schema/runtime checks are not inferred from document inspection: markdown/YAML shape can be checked independently, but effectiveness on real repositories requires further empirical evaluation.

## Coverage and next step

**5/5 chapters (100%)** plus Introduction and Appendix A covered in one completed analysis batch. PR remains **draft**, pending owner review and any further cross-branch integration decisions. No merge without explicit approval.
