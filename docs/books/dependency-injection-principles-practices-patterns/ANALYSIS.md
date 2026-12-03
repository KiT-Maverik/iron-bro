# Dependency Injection: Principles, Practices, and Patterns — Iron Bro source audit

## Bibliography and workflow

- **Publication:** Steven van Deursen and Mark Seemann, _Dependency Injection: Principles, Practices, and Patterns_ (Manning, 2019), ISBN 9781617294730.
- **Primary source:** user-provided complete publisher PDF (562 PDF pages). Printed page numbers are used below.
- **Publisher:** https://www.manning.com/books/dependency-injection-principles-practices-patterns
- **Repository baseline:** `master` (the active Iron Bro source tree; default `main` contains an older, structurally different catalog).
- **Method:** sequential five-chapter batches; diagnose recurring code/repository-visible problems, then inspect catalog overlap. Record exact book sections in canonical `supportingPublications`. Avoid treating DI-container usage, interface-per-class design, or author-specific C# practices as universal requirements.
- **Review state:** all 15 chapters analyzed in three five-chapter batches; draft PR retained for external review. Do not merge without explicit approval.

## Complete chapter coverage

| Chapter                                                       | Printed pages | Batch | Status             |
| ------------------------------------------------------------- | ------------- | ----- | ------------------ |
| 1. The basics of Dependency Injection: What, why, and how     | 3–33          | 1     | Analyzed — batch 1 |
| 2. Writing tightly coupled code                               | 34–51         | 1     | Analyzed — batch 1 |
| 3. Writing loosely coupled code                               | 52–80         | 1     | Analyzed — batch 1 |
| 4. DI patterns                                                | 83–123        | 1     | Analyzed — batch 1 |
| 5. DI anti-patterns                                           | 124–162       | 1     | Analyzed — batch 1 |
| 6. Code smells                                                | 163–208       | 2     | Analyzed — batch 2 |
| 7. Application composition                                    | 211–235       | 2     | Analyzed — batch 2 |
| 8. Object lifetime                                            | 236–280       | 2     | Analyzed — batch 2 |
| 9. Interception                                               | 281–300       | 2     | Analyzed — batch 2 |
| 10. Aspect-Oriented Programming by design                     | 301–340       | 2     | Analyzed — batch 2 |
| 11. Tool-based Aspect-Oriented Programming                    | 341–356       | 3     | Analyzed — batch 3 |
| 12. DI Container introduction                                 | 359–392       | 3     | Analyzed — batch 3 |
| 13. The Autofac DI Container                                  | 393–426       | 3     | Analyzed — batch 3 |
| 14. The Simple Injector DI Container                          | 427–465       | 3     | Analyzed — batch 3 |
| 15. The Microsoft.Extensions.DependencyInjection DI Container | 466–498       | 3     | Analyzed — batch 3 |

## Audit rules

- Existing signal: update only accurate book supporting-publication attribution unless the source provides additional useful recognition, context or remediation.
- Distinct new signal: provide evidence gate, causal mechanism, false positives, exceptions, remediation and the supporting book reference.
- Reject stylistic absolutes and accidental duplicate names across catalog categories.
- Document dispositions per chapter, including zero-signal chapters, rejected candidates and review limitations.

## Batch 1 (chapters 1–5)

## Batch 1 — Chapters 1–5 (complete)

**Change inventory:** 2 new signals (`DI-001`, `DI-002`); 7 existing signals substantively enriched (`AR-009`, `CA-004`, `CC-018`, `CC-020`, `CC-035`, `CC-048`, `CC-054`); 1 attribution-only update (`CA-003`).

### Chapter 1 — DI fundamentals (pp. 3–33)

- **Existing [AR-009](../../../signals/architecture/AR-009.md):** §1.3 distinguishes stable deterministic services/value objects from volatile dependencies; blind interface creation for every class is a false-positive factory. Added the book as a supporting publication and investigation guidance for abstraction cost.
- **Related [CC-035](../../../signals/clean-code/CC-035.md):** §§1.1–1.4 motivate explicit volatile dependencies and creation at a composition boundary, not a prohibition on all object instantiation.
- **Rejected:** "All classes must have interfaces", "DI requires a container", "all use of `new` is harmful", "DI solely exists to enable mocking". These are explicitly contradicted or over-generalized by the source.
- **No new signal:** chapter 1 supplies diagnostic framing and applicability distinctions, not an independently new problem outside the existing catalog.

### Chapter 2 — Tightly coupled e-commerce example (pp. 34–51)

- **Existing [CC-054](../../../signals/clean-code/CC-054.md):** §§2.1–2.3 show core product/discount behavior coupled to the ORM/data-access model; track the source dependency graph instead of trusting a three-layer diagram.
- **Existing [CA-004](../../../signals/clean-architecture/CA-004.md):** §§2.2–2.3 demonstrate change propagation from a volatile data-access module into supposedly independent domain code. This is conditional on an intended stable boundary; it is not a universal three-tier rule.
- **Existing [CC-020](../../../signals/clean-code/CC-020.md):** §§2.1.2, 2.3.3 show a reusable persistence context reading its own configuration file and hiding a connection-string dependency. Evaluate actual configuration ownership and setup cost.
- **Existing [CC-035](../../../signals/clean-code/CC-035.md):** §2.1.3's direct construction of a database context by a domain service is the same root cause as the catalog's existing runtime composition signal.
- **Rejected:** separate signals for "uses Entity Framework", "view formats money", and "layering is always required"; these do not establish independent recurrent causal problems without demonstrated boundary, presentation or maintainability consequences.

### Chapter 3 — Loosely coupled rewrite (pp. 52–80)

- **Existing [CC-054](../../../signals/clean-code/CC-054.md), [CA-004](../../../signals/clean-architecture/CA-004.md):** §§3.1–3.2 invert the dependency direction so the domain owns ports and outer infrastructure supplies implementations. Retain the contextual caveat that an ORM-backed CRUD feature can be designed differently when isolation is not a practical requirement.
- **Existing [AR-009](../../../signals/architecture/AR-009.md):** §3.2 explicitly states that DTOs/entities/view models need not implement an interface just to follow DI principles.
- **Existing [CC-035](../../../signals/clean-code/CC-035.md):** the book's composition entry point illustrates a remediation, not a separate "no container" signal.
- **Rejected:** "all domain models must be completely dependency-free", "all applications need a custom controller activator", "Pure DI is inherently better than container composition"; these confuse one book example with cross-stack obligations.
- **No new signal:** the rewritten application's practices primarily validate/remediate failures already cataloged.

### Chapter 4 — DI patterns (pp. 83–123)

- **Existing [CC-035](../../../signals/clean-code/CC-035.md):** §4.1 explains the _Composition Root_ as one logical ownership boundary for object graph assembly. Valid roots may contain helper modules and framework factories; they need not be one literal method.
- **Existing [CC-018](../../../signals/clean-code/CC-018.md):** §4.4 shows a required property-injected collaborator that can be absent before first use, or replaced at an invalid point in the object's lifetime. Detect missing guards/defaults and reachable invalid usage; do not ban legitimate optional or library-specific property injection.
- **Existing [AR-009](../../../signals/architecture/AR-009.md):** §4.5 helps avoid factory/interface/per-class abstractions without a real volatility or extension boundary.
- **Rejected:** "constructor injection is mandatory everywhere", "method injection is always wrong", "property injection is universally bad", and "every library needs a composition root". The authors explicitly discuss contextual alternative patterns and only startup applications have composition roots.
- **No new signal:** pattern descriptions supply concrete tests and remedies for cataloged risks.

### Chapter 5 — DI anti-patterns (pp. 124–162)

- **Existing [CC-035](../../../signals/clean-code/CC-035.md), enriched:** §5.1's _Control Freak_ covers direct construction of volatile dependencies, static factories choosing implementation types and test-only constructor overloads with production defaults. New signal creation would duplicate the catalog's root cause.
- **New [DI-001](../../../signals/dependencies/DI-001.md) — Runtime Service Location Hides Required Dependencies:** §5.2 describes an unbounded registry used **inside consuming components**, hiding required collaborators and shifting API breakage/registration errors to runtime. It is distinct from concrete construction and from legal resolution at an application entry point.
- **Existing [CC-048](../../../signals/clean-code/CC-048.md), enriched:** §5.3's _Ambient Context_ includes replaceable static time/logger providers and context scope. Diagnose unscoped shared provider changes only with credible inter-consumer impact; a fixed, safe logger alone is not a finding.
- **New [DI-002](../../../signals/dependencies/DI-002.md) — Pluggable Implementations Forced into Uniform Construction Signatures:** §5.4's _Constrained Construction_ requires all implementations to match a reflection/plugin-loader constructor convention, hiding genuine dependencies and hindering shared lifetimes. Different from a documented plugin bootstrap API and from DI-001.
- **Existing [CA-003](../../../signals/clean-architecture/CA-003.md), attribution only:** §5.1.2's static factory example introduces a package-level domain/data-access import cycle, already fully diagnosed by CA-003. Added the precise source; no duplicate signal or unnecessary body changes.
- **Existing [CC-018](../../../signals/clean-code/CC-018.md):** §5.2's registration-before-use is another concrete case of a hidden temporal precondition; DI-001 is preferred where the locator is the primary root cause.
- **Rejected:** static keyword as a universal smell; ban on logger access; banning all simple constructors, factories, provider lookups or plugin loaders; duplicating Control Freak as a book-specific signal; separate "Service Locator in tests" signal where there is only one runtime service-location root cause.

### Semantic overlap and single-finding rules

| Source issue                                                       | Canonical signal | Suppress duplicate when                                                                                             |
| ------------------------------------------------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| Consumer constructs and chooses volatile services                  | CC-035           | A static factory or overloaded constructor merely disguises the same construction decision                          |
| Consumer resolves undeclared dependencies from a generic registry  | DI-001           | Same call also fits CC-035's general detection; report the specific hidden requirement                              |
| Unscoped writable static time/logger provider                      | CC-048           | Same code also displays CC-018 temporal coupling or ambient-access syntax                                           |
| Loader forces uniform constructors on divergent plugins            | DI-002           | Downstream workaround also introduces a hidden locator; investigate original constraint first                       |
| Domain policy imports ORM/UI implementation                        | CC-054           | CA-004 is a consequence of the same edge rather than an independently demonstrated stable-component release problem |
| Genuine package-level import cycle from a static factory           | CA-003           | The exact same cycle is described as a Control Freak consequence with no separate construction defect               |
| Required setter-based service can be absent or replaced during use | CC-018           | The only evidence is optional injection with a safe local default                                                   |
| Unnecessary interface for a stable value object                    | AR-009           | There is no real extra maintenance/abstraction cost beyond the existence of an interface                            |

### Verification and open questions

- Verified canonical ID, header structure, categories and source fields against the repository's `signals/KNOWLEDGE-CONTRACT.md` and `shared/db/src/constants/signal.constraints.ts`.
- Book attribution in each new or enriched signal uses the same Manning URL and printed chapter/page references.
- No signal is a reported defect in the Iron Bro implementation; the work is a literature-derived review catalog.
- At the end of batch 1, chapters 6–15 still remained; batch 2 subsequently completed chapters 6–10, and batch 3 completed chapters 11–15. Later results supersede these intermediate workflow notes.
- Workspace build/CI execution and cross-branch merge-conflict checks are separate from this editorial review; no local/npm CI success is claimed.

## Batch 2 — Chapters 6–10 (complete)

**Change inventory:** **5 new** canonical signals (DI-003–DI-007); **10 existing substantively enriched** (RG-CS-002, RG-CS-004, AR-005, AR-009, CC-050, CC-036, CC-035, CC-054, DB-014, SE-019); **1 supporting-publication-only** existing update (REL-007). These counts describe changes made **during batch 2**, not cumulative PR change totals. Each new/enriched signal carries a chapter-specific source citation in YAML; earlier batch citations are extended in place for AR-009, CC-035 and CC-054 rather than duplicated.

### Chapter 6 — Code smells (printed pp. 163–208)

- **Existing [RG-CS-002](../../../signals/refactoring-guru/code-smells/bloaters/large-class.md), [RG-CS-004](../../../signals/refactoring-guru/code-smells/bloaters/long-parameter-list.md) and [AR-005](../../../signals/architecture/AR-005.md), enriched:** §6.1 (pp. 164–179) introduces _Constructor Over-injection_ as a clue to an SRP/cohesion problem. Group collaborators by actual business responsibility; consider a natural _Facade Service_ or genuine domain event rather than hiding constructor arguments in properties. The authors' personal threshold of four constructor arguments is **not** an Iron Bro pass/fail rule. A legitimate coarse-grained orchestration boundary can depend on many meaningful services.
- **Existing [AR-009](../../../signals/architecture/AR-009.md), enriched:** §6.2 (pp. 180–193) distinguishes abstract factories that expose infrastructure creation/lifetime choices from legitimate runtime business selection. In the route-calculator case, a controller requiring both a factory and the algorithm it creates may be simpler with one calculator port handling a user-selected route type.
- **Existing [CC-054](../../../signals/clean-code/CC-054.md), enriched:** §6.2.1 (pp. 182–184) shows that an `IRequestContext` interface still leaks HTTP if it exposes a concrete `HttpContext`. Recreating the entire framework as a nested set of interfaces is not automatically the solution; a domain-appropriate user/role capability can be narrower.
- **New [DI-007](../../../signals/dependencies/DI-007.md):** §6.2.1 (pp. 180–187) diagnoses a consumer that has to call a parameterless factory and dispose a created service even though the consumer does not legitimately own a resource lifetime. The factory mechanism is appropriate _inside_ composition, but may leak infrastructure ownership through the business contract.
- **New [DI-003](../../../signals/dependencies/DI-003.md):** §6.3 (pp. 194–208) illustrates a mandatory constructor dependency graph with no valid build order and remedies based on SRP-based separation and narrower lookup ports. **Different from CA-003 and CC-051:** an in-process object graph can be unresolvable even without a cycle in independently releasable package imports.
- **Rejected:** (1) "more than four injected services always means a defect"; (2) "always replace a multi-dependency orchestrator with domain events"; (3) "all factory return types are wrong"; (4) "property injection is a general solution for constructor cycles". Each would ignore explicit source caveats, legitimate protocols or the actual code-level root cause.

### Chapter 7 — Application composition (printed pp. 211–235)

- **Existing [CC-035](../../../signals/clean-code/CC-035.md), enriched:** §§7.1–7.3 (pp. 213–234) show composition at actual entrypoints, including console `Main`, GUI activation and web controller/middleware activation. The correct boundary loads configuration, wires the graph, invokes the use case and releases the graph; its implementation may be split into helpers and cooperate with framework lifecycle hooks.
- **No new signal:** chapter 7 primarily demonstrates _how to apply_ patterns in specific 2019 .NET/UWP/ASP.NET Core APIs. The actionable code-review problem of constructing infrastructure during business execution is already represented by CC-035.
- **Rejected:** (5) "a particular 2019 ASP.NET controller activator or hand-written DI is required for current .NET applications" and "a DI container is mandatory". Platform recipes are not universal review signals.

### Chapter 8 — Object lifetime (printed pp. 236–280)

- **New [DI-005](../../../signals/dependencies/DI-005.md):** §§8.1–8.2 (pp. 238–255) establish that the composer, not the ordinary service consumer, owns lifecycle tracking. The book's custom controller activator creates a disposable data context that must be tracked/released at scope end. **Missing deterministic release of an owned dependency** is independently diagnosable; distinguish borrowed/shared resources, pooled return contracts and double-disposal (CC-062).
- **New [DI-004](../../../signals/dependencies/DI-004.md):** §8.4.1 (pp. 266–269) defines the _Captive Dependency_: a singleton/long-lived collaborator retains a request-scoped or otherwise short-lived dependency, potentially sharing a non-thread-safe session across requests. Trace effective instance retention and transitive lifetime, not registration labels alone.
- **New [DI-006](../../../signals/dependencies/DI-006.md):** §8.4.3 (pp. 275–279) documents unsafe per-thread lifestyle for logical asynchronous operations: a request can resume on a different thread while the original worker handles another request with the same cached context. Thread-local is not equivalent to request/task-local; genuine thread-affine APIs and logical async-context propagation require separate evaluation.
- **New [DI-007](../../../signals/dependencies/DI-007.md), additional source:** §8.4.2 (pp. 269–275) illustrates how injecting `Lazy<T>`, `Func<T>` or a collection of service implementations into unrelated business consumers can leak activation/aggregation mechanics. A virtual proxy or correctly owned composite can preserve simpler contracts, but consumer-owned streams/factories are legitimate when lifecycle itself is part of the contract.
- **Rejected:** (6) "singleton is inherently unsafe"; (7) "every consumer should dispose injected services"; (8) "all `ThreadLocal`, `Lazy`, `Func` and `IEnumerable` use is harmful". These conflate lifecycle implementation with actual ownership, scope and business responsibility.

### Chapter 9 — Interception (printed pp. 281–300)

- **Existing [CC-036](../../../signals/clean-code/CC-036.md), enriched:** §§9.1–9.2 (pp. 283–300) implement auditing, authorization and resilience as decorators that can be composed around services; check that required cross-cutting rules actually cover relevant entry paths.
- **Existing [REL-007](../../../signals/reliability/REL-007.md), supporting publication only:** §9.2.1 (pp. 292–296) supports the established circuit-breaker signal: repeated calls against a persistently failing remote service may need fail-fast containment. Its already sufficient guidance on failure classification, legitimate probes and recovery does not need body duplication.
- **No new signal:** decorator structure is a remediation mechanism; missing/ineffective outage containment and inconsistent cross-cutting enforcement are covered.
- **Rejected:** (9) "every remote call requires its own circuit breaker" and "every service method requires a decorator". The book's examples illustrate available mechanisms, not universal applicability.

### Chapter 10 — Aspect-Oriented Programming by design (printed pp. 301–340)

- **Existing [CC-050](../../../signals/clean-code/CC-050.md), enriched:** §§10.3.1–10.3.3 (pp. 309–327) show an `IProductService` growing across unrelated read, inventory and product-update use cases, forcing consumers/test doubles to depend on members they never use. A typed command-handler model is **one solution**, not a mandatory architecture.
- **Existing [AR-005](../../../signals/architecture/AR-005.md), enriched:** the SOLID refactoring separates independent change drivers, not every method into a tiny service.
- **Existing [AR-009](../../../signals/architecture/AR-009.md), enriched:** §10.3.1 (pp. 309–311) explicitly warns that enforcing OCP and introducing many abstractions has its own cost; evidence of actual change pressure matters.
- **Existing [DB-014](../../../signals/database/DB-014.md), enriched:** §10.3.4 (pp. 327–329) distinguishes one transaction around the _business command_ from separate repository-level transactions that cannot preserve an all-or-nothing multi-repository invariant.
- **Existing [CC-036](../../../signals/clean-code/CC-036.md), enriched:** §10.3.4 (pp. 327–336) illustrates why registered decorators need the correct ordering and scope: security before command side effects, transaction around the actual unit of work, and audit within the intended durability boundary.
- **Existing [SE-019](../../../signals/security/SE-019.md), enriched:** §10.3.4 (pp. 331–335) describes a generic security decorator that refuses commands missing required permitted-role metadata, rather than silently treating missing metadata as authorization.
- **No new signal:** CQRS-like command messages, decorators, passive attributes and AOP by design are optional patterns; their misuse is already covered by specific catalog records.
- **Rejected:** (10) "every application must use generic command handlers or CQRS"; (11) "AOP requires dynamic interception tools"; (12) "serialize every business command in full for audit/replay". The last is a design example rather than a validated privacy/security requirement; command payloads can be sensitive and audit semantics depend on policy.

### Cross-signal reporting safeguards

| Situation to investigate                                                                            | Prefer                   | Do not duplicate under                                                                              |
| --------------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------- |
| Mandatory constructor-cycle of selected runtime implementations                                     | DI-003                   | CA-003/CC-051, unless _independent package release_ cycles are separately shown                     |
| Singleton or cache retains request/transaction-specific collaborator                                | DI-004                   | DI-005 (unreleased owned resource), DI-006 (wrong thread identity)                                  |
| Composer-owned disposable lacks timely teardown at its required scope boundary (missing or delayed) | DI-005                   | CC-062 (competing teardown owners), DI-004 (retained beyond intended scope)                         |
| Async request treated as equivalent to thread-pool worker identity                                  | DI-006                   | Generic concurrency/lifetime signals when one thread-scope root cause explains the observed effects |
| Consumer accepts `Lazy<T>`/factory solely for service activation detail                             | DI-007                   | DI-002 (forced plugin constructor shape), DI-005 (missing disposal), AR-009 (speculative factory)   |
| Large DI constructor manifests multiple unrelated responsibilities                                  | RG-CS-002 / AR-005       | RG-CS-004 when it is the same evidence; number of args alone is not a finding                       |
| Wide business interface forces unrelated test/mock obligations                                      | CC-050                   | APB-007 and large-class signals absent separate effects                                             |
| Transaction and authorization aspects configured incompletely                                       | DB-014 / SE-019 / CC-036 | Multiple broad reports for one underlying missing operation guard                                   |

### Batch 2 validation and limitations

- Read the actual uploaded PDF chapter content, with printed page references, including code examples and the book's explicit caveats on factory choice, scope, SRP and OCP.
- Maintained one canonical book publication reference per updated signal; retained all pre-existing source entries and stable IDs.
- Reviewed catalog overlap with DI-001/002 and the established code-quality, dependency, reliability, database, security, architecture and Refactoring.Guru signals.
- Confirmed new content remains **investigation prompts**, not claims that repository code is broken; source code evidence and legitimate exceptions are required.
- The 2019 .NET Core/UWP API examples are historical; use generalizable patterns and verify modern framework-specific guidance independently if implementing a fix.
- CI/npm validation and final catalog-wide audit remain outstanding; no workspace test pass or full-book completion is claimed.

**All five-chapter batches have been analyzed.** A final cross-catalog and metadata review follows in the next section; retain the same PR branch and do not merge without explicit approval.

## Batch 3 — Chapters 11–15 (complete)

**Chapter-by-chapter inventory:** 2 new signals (**DI-008**, **DI-009**); 12 existing signal documents further enriched during this batch (**DI-001**, **DI-002**, **DI-003**, **DI-004**, **DI-005**, **DI-007**, **CC-018**, **CC-035**, **CC-036**, **CC-048**, **AR-009**, **DE-001**). Six of those existing records were new earlier in this PR; the batch count is **not** a count of new canonical catalog records. All changes are documented in canonical YAML supporting-publication entries and evidence-gated bodies.

### Chapter 11 — Tool-based Aspect-Oriented Programming (pp. 341–356)

- **Existing [CC-036](../../../signals/clean-code/CC-036.md), enriched:** §11.1 (pp. 342–349) compares dynamic interceptors with handwritten decorators: a generated proxy normally acts at eligible virtual/interface method boundaries. Required authorization, auditing or transaction policy may be bypassed by calls not reaching the proxy. Check actual coverage and order of policy; availability of the proxy tool alone is not a guarantee.
- **Existing [CC-048](../../../signals/clean-code/CC-048.md) and [CC-018](../../../signals/clean-code/CC-018.md), enriched:** §11.2 (pp. 350–355) shows compile-time-woven attribute aspects unable to receive a runtime-constructed circuit breaker through normal constructor injection in that .NET attribute model. The illustrated public static breaker workaround introduces global override/isolation and pre-initialization risks. Diagnose the **actual unsafe startup or shared state**, not mere use of attributes.
- **Existing [DI-001](../../../signals/dependencies/DI-001.md), relevant:** dynamically resolving a breaker from a global registry at every aspect invocation may hide requirements; report as consumer-side locator only if the aspect really escapes a controlled composition boundary.
- **Rejected:** an unconditional anti-weaving or anti-dynamic-proxy signal. The authors strongly disfavor compile-time weaving for DI, but some weaving, generated instrumentation and platform interceptors may expose stable, testable injection boundaries. Tool preference alone is not an inspectable recurring code defect. Also rejected: an automatic performance finding from proxy reflection; the source notes the overhead is often negligible relative to actual I/O.

### Chapter 12 — DI Container introduction (pp. 359–392)

- **New [DI-008](../../../signals/dependencies/DI-008.md) — Unverified Dependency Composition Fails on a Supported Activation Path:** §§12.1–12.3 (pp. 360–389) show why a container's weakly typed `Resolve`, reflection-based auto-wiring and convention registration can defer a missing binding until one graph is activated. A **reachable supported root with an invalid registration** plus missing effective activation validation is an independent diagnostic mechanism.
- **New [DI-009](../../../signals/dependencies/DI-009.md) — One Intended Shared Dependency Is Assembled as Independent Instances:** §12.3.2 (pp. 388–389) discusses torn/ambiguous lifestyles in manual composition, while §§13.1.2 and 15.1.2 (pp. 399–400, 473–475) illustrate separate singleton registration caches in Autofac and MS.DI; §14.1.2 (pp. 433–434) supplies the contrasting Simple Injector deduplication case. The intended application- or scope-wide instance can be independently created or registered in different paths. Distinct from **DI-004**, which is a _short-lived dependency captured too long_, not duplicated shared identity. Verify actual identity requirement before reporting.
- **Existing [DI-001](../../../signals/dependencies/DI-001.md), enriched:** §12.1.1 (pp. 361–363) emphasizes that the container's `Resolve` API looks like Service Locator, yet is legitimate at a **Composition Root**. The question is whether ordinary consumers have undisclosed required collaborators.
- **Existing [AR-009](../../../signals/architecture/AR-009.md), [CC-035](../../../signals/clean-code/CC-035.md), [DE-001](../../../signals/dependencies/DE-001.md), enriched:** §§12.2–12.3 (pp. 373–392) frame container versus Pure DI selection as a cost/benefit decision: convention-based assembly reduces registration repetition, while reflection and third-party tooling add deferred errors and learning costs. No DI framework, container-free codebase or custom implementation is automatically superior.
- **Existing [DI-008](../../../signals/dependencies/DI-008.md), further context:** §12.2.3 (pp. 379–384) warns that auto-registered components must be constructible by the chosen convention. Factory-only modules may need explicit registration and exemption from scans.
- **Rejected:** “JSON configuration is always wrong,” “all registration entries must be handwritten,” “scan all types ending in Service,” “a container is always necessary,” or “Pure DI always compiles safely.” Runtime registries, dynamic plugins and alternate deployment-specific configuration have legitimate use cases; compiler checks alone do not prove scope/disposal correctness.

### Chapter 13 — The Autofac DI Container (pp. 393–426)

- **Existing [DI-005](../../../signals/dependencies/DI-005.md), enriched:** §13.2.2 (pp. 406–409) and **Figure 13.3 (printed p. 407)** distinguish application Singletons, per-scope instances, and transients tracked for release. Root resolution of disposable transients can retain instances until root disposal. Check actual creation/retention and scope teardown.
- **Existing [DI-004](../../../signals/dependencies/DI-004.md), enriched:** §13.2 (pp. 404–409) demonstrates that a transient inside a Singleton can appropriately share the singleton's lifetime **if its actual contract permits**; a scoped non-thread-safe collaborator captured by a singleton is not safe merely because a container constructed it.
- **Existing [DI-002](../../../signals/dependencies/DI-002.md), enriched:** §13.3 (pp. 409–414) shows factory registration of primitives or special constructors at the composition boundary. The use of factories is a tool, not proof that implementations must all share a parameterless signature.
- **Existing [CC-036](../../../signals/clean-code/CC-036.md), supporting source extended:** §13.4 (pp. 414–426) builds decorators and composites; inspect wrapper order and the actual policy inclusion rule.
- **Rejected:** Autofac-specific register-method names, assembly conventions, or scope helper APIs as Iron Bro signals. No standalone new signal: lifetime and activation mechanisms already covered.

### Chapter 14 — The Simple Injector DI Container (pp. 427–465)

- **Existing [DI-008](../../../signals/dependencies/DI-008.md), new supporting case:** §14.2.4 (pp. 444–447) and **Figure 14.4 (printed p. 445)** separate `Register` → `Verify` → `Resolve`. Merely resolving one graph does not detect every lifetime mismatch; effective startup verification can detect invalid supported graphs. Inspect framework support and activation coverage rather than requiring a literal `Verify()` call.
- **Existing [DI-004](../../../signals/dependencies/DI-004.md), enriched:** §14.2.4 (pp. 445–447) demonstrates stricter lifestyle mismatch diagnostics than the book's Autofac/MS.DI default behavior. A singleton with a transient _can_ be correct where the retained collaborator is immutable/stateless. Diagnostic suppression needs demonstrated contract reasoning; do not treat all suppression as automatically invalid.
- **Existing [DI-005](../../../signals/dependencies/DI-005.md), supporting source extended:** §14.2 (pp. 437–443) discusses scope-owned disposal and different root-versus-scope tracking semantics.
- **Existing [DI-002](../../../signals/dependencies/DI-002.md), enriched:** §14.3 (pp. 448–453) illustrates container factory registration for constructors with primitive configuration.
- **Rejected:** “ambient DI scopes are the Ambient Context anti-pattern.” §14.2.3 (pp. 443–444) describes an **async-flow-aware scoped resolution mechanism**, which need not be a writable process-wide provider. Thread identity problems remain correctly represented by **DI-006**, not this implementation technique.

### Chapter 15 — The Microsoft.Extensions.DependencyInjection DI Container (pp. 466–498)

- **Existing [DI-004](../../../signals/dependencies/DI-004.md) and [DI-005](../../../signals/dependencies/DI-005.md), enriched:** §15.2.2 (pp. 477–480), **Figure 15.3 (printed p. 478)**, shows per-scope reuse, transients tracked by the creating provider and root-held disposable transients. The 2019 authors warn that scope validation detects scoped-to-singleton captures but not all transient-to-singleton captures. Check current host/version behavior instead of asserting all present-day MS.DI builds are identical.
- **Existing [DI-001](../../../signals/dependencies/DI-001.md) and [DI-007](../../../signals/dependencies/DI-007.md), enriched:** §15.4.4 (pp. 494–498) locates `IServiceProvider`/type-list handling inside a **composition-side generic composite adapter** when native registration cannot assemble a specific closed-generic handler sequence. This is not automatically an end-user business service using Service Locator; the exception depends on actual ownership.
- **Existing [DI-003](../../../signals/dependencies/DI-003.md), enriched:** §15.4.4 (pp. 494–496) demonstrates an assembly scan for `INotificationService` mistakenly including its **own Composite** in the wrapped sequence, yielding self-reference and failure/stack overflow on activation. This is an existing mandatory composition cycle, not a new vendor-specific signal. Exclude composite/decorator registrations from their underlying implementation sets.
- **Existing [DI-002](../../../signals/dependencies/DI-002.md), supporting source extended:** §15.3 (pp. 480–485) covers implementation-specific factories and parameter objects without forcing every implementation to use one constructor signature.
- **Rejected:** “all injectable transients are short-lived,” “`IServiceProvider` must never appear anywhere,” “all open-generic composites are harmful,” “MS.DI always produces the 2019 exception message,” and a separate recursive-composite signal duplicating DI-003. Treat provider capabilities and diagnostics as **version- and host-specific**.

## Final book-wide coverage and deduplication check

| Batch | Chapters | New IDs added                          | Existing canonical records enriched or source-cited                                            |
| ----- | -------- | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1     | 1–5      | DI-001, DI-002                         | AR-009, CA-003, CA-004, CC-018, CC-020, CC-035, CC-048, CC-054                                 |
| 2     | 6–10     | DI-003, DI-004, DI-005, DI-006, DI-007 | AR-005, AR-009, CC-035, CC-036, CC-050, CC-054, DB-014, REL-007, SE-019, RG-CS-002, RG-CS-004  |
| 3     | 11–15    | DI-008, DI-009                         | AR-009, CC-018, CC-035, CC-036, CC-048, DE-001, DI-001, DI-002, DI-003, DI-004, DI-005, DI-007 |

### Canonical problem boundaries

- **CC-035:** consumer constructs volatile infrastructure inside business code; **DI-001:** consumer _locates_ undeclared services through a generic resolver; **DI-008:** a _supported root_ has invalid or incomplete registration not effectively validated before use.
- **DI-003:** mandatory runtime **construction** cycle; **CA-003/CC-051:** **source/release** cycle between intended independent components. The same repository might exhibit both, but report separately only with independently actionable evidence.
- **DI-004:** captive instance retained past the intended logical scope; **DI-005:** resource owned by composition lacks a valid, timely release path; **DI-006:** thread identity incorrectly models logical async operation scope; **DI-009:** intended shared service is accidentally split into separately created instances. Scope keywords alone do not prove any of these.
- **DI-002:** plugin loader requires unreasonably uniform constructors; **DI-007:** consumer-facing _behavior_ contract exposes otherwise unnecessary activation/lifecycle mechanics.
- **RG-CS-002, AR-005 and RG-CS-004:** diagnose the underlying cohesion/constructor-argument confusion only once. The book's numerical threshold for constructor dependencies is not a signal.
- **CC-036, SE-019, DB-014, REL-007:** policy enforcement, authentication/authorization, transaction atomicity and outage containment already have canonical problem owners; interception/decorator tools provide conditional remedies rather than duplicate new signal IDs.
- **CC-048 and CC-018:** mutable global aspect configuration versus startup-order prerequisites. Do not issue two reports for one single evidenced startup/configuration defect.

### Source and validation status

- All 15 chapters have a disposition, including chapters with **zero** new signals, and named cases that were rejected or consolidated.
- New signals **DI-001–DI-009** remain cross-language/contextual, with supporting publication entries and distinct code evidence, causal consequences, diagnostic steps, practical remediation and exceptions.
- Original catalog records preserve stable IDs and pre-existing citations. Book attribution identifies it as **literature-derived design guidance**, not first-hand incident reporting or proof the author's employer experienced a defect.
- Book figures reviewed in context: Autofac lifetime-scope diagram (13.3, printed p. 407), Simple Injector configure/verify/resolve flow (14.4, printed p. 445) and MS.DI scope diagram (15.3, printed p. 478). Their layouts reinforce why **scope ownership, composition verification, and dependency lifetime** are distinct diagnostics.
- Static metadata/ID/duplicate checks and GitHub PR mergeability review must be recorded separately from **npm test/build/CI**. This editorial content change is not proof that any underlying application violates the catalog. A complete source review is not the same as an exhaustive review of all third-party container versions.

**All three five-chapter batches are complete.** PR remains **Draft** for review; no merge was requested.

## Final repository-level verification

Conducted after all three batches were committed:

1. **Coverage:** Confirmed exactly 15 chapter rows, all marked analyzed; no chapter remains in `Not started` status.
2. **Changed-file inventory:** GitHub PR reports **27 files**: **9 new** `DI-001`–`DI-009` documents, **17 pre-existing signal documents** changed, and **1** book-analysis document.
3. **Metadata contract:** Re-fetched and checked **all 26 modified signal files** against the required `id`, `name`, `summary`, `source`, `categories`, `supportingPublications` and `reporter` fields; verified all required substantive headings (`Problem`, `Consequences`, `Detection`, `Remediation`, `Exceptions`). Checked every listed category against the current curated taxonomy.
4. **Supporting publications:** All 26 modified signal files contain **exactly one structured citation to this book**, its Manning publisher URL, and a title no longer than the schema maximum of **300 characters**. Previous supporting publications are preserved.
5. **Stable identifiers:** New files have unique matching `DI-001`–`DI-009` path/metadata IDs; existing IDs and legacy mappings are unchanged. The tree scan confirms each of those nine new IDs occurs at one canonical file path.
6. **Overlap:** Evaluated against the existing CC-035, CC-036, CC-048, CC-050, AR-005, AR-009, CA-003, CA-004, CC-018, DB-014, REL-007, RG-CS-002, RG-CS-004 and others. New signals concern distinct observable root causes; evidence gates require suppressing duplicate findings in an individual application.
7. **Source review:** Reviewed the complete supplied PDF's chapter 11–15 text and the lifetime/verification diagrams, in addition to earlier documented chapter 1–10 source analysis. Vendor/API illustrations are historical, and no current container-version behavior is assumed without specific verification.
8. **Limitations:** This is a **structural and editorial validation**, not a passing automated workspace build, application runtime integration test, or exhaustive semantic search of every catalog entry. GitHub may recompute mergeability asynchronously; inspect its current result at review time. No CI/npm pass is claimed.

**Disposition:** Content analysis complete. Retain PR #63 as **Draft** for human review; do not merge automatically.
