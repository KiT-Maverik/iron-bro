# Clean Architecture — source review and signal extraction

**Book:** Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_, Pearson / Prentice Hall, ISBN 978-0-13-449416-6. [Official publisher catalog](https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166).

**Scope:** source-based, chapter-by-chapter extraction of actionable code-review signals, building on [Clean Code PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31) and the existing Iron Bro catalog.

## Editorial protocol

1. Inspect the book's **actual chapter** and concrete examples before deciding. Record every chapter, including chapters that yield no independent signals.
2. Compare the proposed review condition (not merely its label) to all existing signals, including records on other open PRs. **Reuse and enrich first; never create a second ID for the same actionable defect.**
3. If an existing signal already covers it, preserve its identity and earlier attribution, append a precise **Clean Architecture** entry to `supportingPublications`, and strengthen detection/remediation/false-positive guidance **only when** the chapter adds specific evidence. Where useful, append a short `Clean Architecture source note` identifying the book and printed page.
4. Create `CA-...` records only for genuinely independent, testable failure modes. Each new document must have a bottom-of-document `## Source note` explicitly attributing **Clean Architecture — Robert C. Martin**, with chapter/printed page and a distinction between the author's claim and our editorial inference.
5. The book expresses architectural opinions. Do not convert preferences, hypothetical future flexibility, project-level outcome metrics, or rhetorical examples into automatic code defects. Document exceptions and the evidence needed before recommending a fix.
6. Cite the publisher's book page for bibliographic provenance; add chapter and verifiable page references to the supplied PDF; do not claim printed-edition pagination when it cannot be verified. Do not upload the book text or reproduce long passages.

## Sequential chapter ledger

| Chapter    | Title                                        | Status       | Outcome                                                                                                                                     |
| ---------- | -------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1          | What Is Design and Architecture?             | **Reviewed** | 0 new, 0 enriched; architectural goals and change-cost outcomes are not independent code-local diagnoses                                    |
| 2          | A Tale of Two Values                         | **Reviewed** | 0 new, 0 enriched; behavior versus changeability is a prioritization argument, not a separately detectable defect                           |
| 3          | Paradigm Overview                            | **Reviewed** | 0 new, 0 enriched; explanation of paradigms is not an independently actionable defect                                                       |
| 4          | Structured Programming                       | **Reviewed** | 0 new; enriched **AR-005** with functional decomposition / testability source                                                               |
| 5          | Object-Oriented Programming                  | **Reviewed** | 0 new; enriched **CC-009** with plugin-style dependency inversion source                                                                    |
| 6          | Functional Programming                       | **Reviewed** | 0 new; enriched **CC-016** with confined mutability / atomicity source                                                                      |
| 7          | SRP: The Single Responsibility Principle     | **Reviewed** | 0 new; enriched **AR-005** with actor-based change drivers, accidental cross-policy sharing and merge-risk evidence                         |
| 8          | OCP: The Open-Closed Principle               | **Reviewed** | 0 new; **AR-005**, **CC-009**, **CC-028** enriched with Chapter 8 supporting publications and diagnostic examples                           |
| 9          | LSP: The Liskov Substitution Principle       | **Reviewed** | 0 new; **RG-CS-007** and **RG-CS-006** enriched directly in their owning open PR #30, each with a Clean Architecture supporting publication |
| 10         | ISP: The Interface Segregation Principle     | **Reviewed** | **1 new: CA-001**; **2 enriched: CC-031, DE-011**, all with specific Chapter 10 supporting-publication entries                              |
| 11         | DIP: The Dependency Inversion Principle      | **Reviewed** | 0 new; enriched **CC-009**, **CC-035**, and **AR-009**, all with Chapter 11 supporting publications                                         |
| 12         | Components                                   | **Reviewed** | 0 new, 0 enriched; definitions and historical linker/relocatability story, no independent diagnosed code failure                            |
| 13         | Component Cohesion                           | **Reviewed** | 1 new **CA-002**; enriched **AR-005**, **CA-001** (REP, CCP, CRP)                                                                           |
| 14         | Component Coupling                           | **Reviewed** | 2 new **CA-003**, **CA-004**; enriched **CC-009**, **AR-009** (ADP, SDP, SAP)                                                               |
| 15         | What Is Architecture?                        | **Reviewed** | 0 separately new; enriched **CC-009**, **AR-009**; deployment problem also sourced in **CA-005**                                            |
| 16         | Independence                                 | **Reviewed** | 1 new **CA-005** (also sourced to Ch. 15); enriched **AR-005**, **AR-016**, and **RG-CS-014 in PR #30**                                     |
| 17         | Boundaries: Drawing Lines                    | **Reviewed** | 0 separately new; enriched **CC-009**, **CA-005**, **TE-006**; Chapter 17 also supports **CA-006**                                          |
| 18         | Boundary Anatomy                             | **Reviewed** | 1 new **CA-006**; enriched **CC-009**, **CA-005**                                                                                           |
| 19         | Policy and Level                             | **Reviewed** | 0 new; enriched **CC-009**, **CA-004**, **AR-005**                                                                                          |
| 20         | Business Rules                               | **Reviewed** | 0 new; enriched **CC-009**, **CC-027**, **CC-031**, **AR-016**, **AR-005**                                                                  |
| 21         | Screaming Architecture                       | **Reviewed** | 1 new **CA-007**; enriched **TE-006**                                                                                                       |
| 22         | The Clean Architecture                       | **Reviewed** | 0 new; enriched **CC-009**, **CC-031**, **AR-016**                                                                                          |
| 23         | Presenters and Humble Objects                | **Reviewed** | 0 new; enriched **TE-006**, **AR-016**                                                                                                      |
| 24         | Partial Boundaries                           | **Reviewed** | 1 new **CA-008**; enriched **AR-009**                                                                                                       |
| 25         | Layers and Boundaries                        | **Reviewed** | 0 new; enriched **CC-009**, **AR-009**, **AR-005**, **CA-005**                                                                              |
| 26         | The Main Component                           | **Reviewed** | 0 new; enriched **CC-035**                                                                                                                  |
| 27         | Services: Great and Small                    | **Reviewed** | 0 new; **RG-CS-012** enriched in PR #30 and **CC-028** enriched in PR #38                                                                   |
| 28         | The Test Boundary                            | **Reviewed** | 0 new; **TE-011**, **TE-006**, **SE-010** enriched                                                                                          |
| 29         | Clean Embedded Architecture (James Grenning) | **Reviewed** | **1 new CA-009**; **AR-005**, **TE-006** enriched in PR #38 and **RG-CS-014** in PR #30                                                     |
| 30         | The Database Is a Detail                     | **Reviewed** | 0 new; **CC-031**, **AR-016**, **CC-009** enriched                                                                                          |
| 31         | The Web Is a Detail                          | **Reviewed** | 0 new; **FE-004**, **CC-009** enriched                                                                                                      |
| 32         | Frameworks Are Details                       | **Reviewed** | 0 new; **CC-031**, **CC-035** enriched                                                                                                      |
| 33         | Case Study: Video Sales                      | **Reviewed** | 0 new; **AR-005**, **CC-009** enriched                                                                                                      |
| 34         | The Missing Chapter (Simon Brown)            | **Reviewed** | 0 new; **AR-017**, **CA-008**, **CA-007** enriched                                                                                          |
| Appendix A | Architecture Archaeology                     | **Reviewed** | 0 new; **AR-009**, **CC-009**, **CC-031**, **CA-009** enriched; historical examples used selectively                                        |

### Chapter 1 — What Is Design and Architecture? (supplied PDF pp. 25–32)

**Main argument:** software architecture and lower-level design together determine how expensive continued development becomes. The anonymous case study illustrates how delivery effort can grow as the system accumulates structural problems. The author also warns that deferring cleanup and expecting a complete rewrite to solve everything can be misleading.

**Reviewed candidates:**

- **Change cost increases across releases.** A useful project diagnostic only when supported by change history, but _not_ its own identifiable root-cause code defect. Inspect concrete architectural mechanisms in later chapters rather than issuing a generic 'architecture is bad' signal.
- **Deferred cleanup / rewriting from scratch.** This is about engineering behavior and strategic risk, not sufficiently precise static code evidence for a new Iron Bro signal.
- **TDD case-study productivity comparison.** One reported experiment is not an actionable signal for a specific codebase, nor proof of a universal development-speed guarantee.

**Decision:** no new records and no publication-only edits. Existing code-quality and architecture signals already address concrete instances of high coupling and change friction, but this introductory chapter adds no narrow diagnostic mechanism that warrants a new claim in one of those records.

### Chapter 2 — A Tale of Two Values (supplied PDF pp. 33–36)

**Main argument:** software provides both behavior and changeability; an apparently working system can lose value when modifying it becomes prohibitively costly. The distinction between urgent feature delivery and important structural work is an organizational prioritization concern.

**Reviewed candidates:**

- **Features are delivered while structural flexibility declines.** Not a code-local failure mode by itself; an agent must trace the specific high-coupling, wrong-boundary, or volatile-dependency mechanism before recommending an implementation change.
- **Hard-to-change architecture despite correct present behavior.** An architectural quality symptom that must be decomposed into precise causes; do not introduce another broad umbrella signal.

**Decision:** no new records and no publication-only edits. Revisit this motivation when subsequent chapters yield demonstrable module, component, and dependency evidence.

### Chapter 3 — Paradigm Overview (supplied PDF pp. 38–40)

**Main argument:** structured programming constrains direct jumps, OO disciplines indirect control transfer, and functional programming limits assignment/mutation. These are categories of reasoning rather than a general prohibition on particular modern syntaxes.

**Decision:** 0 new, 0 enriched. A generic 'not functional programming' or 'not object-oriented' finding would be a false positive. Concrete architectural and concurrency violations appear in later chapters.

### Chapter 4 — Structured Programming (supplied PDF pp. 41–45)

**Main argument:** decomposition into manageable units enables falsifiable checks; testing can expose an error, but passing tests cannot establish universal correctness.

**Mapped to:** existing **AR-005 — Insufficient Functional Decomposition** (book citation + source note added). Decompose only where independent behavior and real maintenance/testability costs justify it. The testability thesis is supporting reasoning rather than a separate 'missing tests' finding; **CC-023** already covers specific uncovered high-risk behavior.

**Decision:** 0 new, 1 enriched. Do not create an unconditional anti-goto or 'all code requires formal proof' signal.

### Chapter 5 — Object-Oriented Programming (supplied PDF pp. 46–55)

**Main argument:** interfaces/polymorphism can invert source dependency direction independently of runtime call direction; core business rules need not import UI/database implementation details.

**Mapped to:** existing **CC-009 — Base Abstraction Coupled to Concrete Derivatives**, whose scope also covers higher-level policy coupled to particular downstream implementations. Added a Chapter 5 source citation and caveat that interfaces should be justified by an actual extension/stability boundary.

**Decision:** 0 new, 1 enriched. The chapter's historical account of encapsulation/inheritance and its architectural argument are not themselves new code-review failure modes.

### Chapter 6 — Functional Programming (supplied PDF pp. 56–61)

**Main argument:** immutable computations avoid many shared-state hazards; state changes should be controlled and, where multiple actors can update a shared invariant, appropriately atomic. Examples include Clojure atoms and event sourcing.

**Mapped to:** existing **CC-016 — Unprotected Concurrent State Transition**. Added Chapter 6 source citation and explicit author attribution. The signal retains its interleaving-based detection threshold.

**Decision:** 0 new, 1 enriched. Do not treat every mutable field, CRUD operation, or absence of event sourcing as a code smell. Event sourcing is an optional architecture with its own operational costs.

### Chapter 7 — SRP: The Single Responsibility Principle (supplied PDF pp. 64–69)

**Source-verified focus:** SRP is about a module answering to one **actor** (a group with a shared reason to change). It must not be confused with the lower-level function heuristic to 'do one thing'. The book demonstrates two concrete failure mechanisms and two possible design responses.

- **Accidental duplication / cross-actor coupling** (PDF pp. 65–66, Figures 7.1–7.2): `Employee.calculatePay()` (CFO/accounting), `reportHours()` (COO/HR) and `save()` (CTO/database administration) have different specification owners. A shared `regularHours()` looks like sound deduplication until payroll and HR rules legitimately diverge: modifying the common algorithm for one actor breaks the other.
- **Merges** (PDF pp. 66–67): unrelated HR reporting and database schema changes collide in one owner. Recurrent independent edit pressure can support an SRP diagnosis, but **merge conflict count alone is not a code defect**.
- **Solutions** (PDF pp. 67–68, Figures 7.3–7.5): separate policy-owned operations (e.g., `PayCalculator`, `HourReporter`, `EmployeeSaver`) while retaining genuinely shared data; optionally present a thin facade. The author does **not** require one method per class.

**Catalog comparison:**

- **Enriched AR-005 — Insufficient Functional Decomposition.** Added the book citation and a bottom source note; detection now traces distinct actor-owned policy changes, incorrect cross-policy helper sharing, and historical merge pressure. Remediation and exceptions distinguish genuine policy separation from needless class proliferation.
- **RG-CS-010 — Divergent Change** (open PR #30) already covers a class modified for multiple unrelated reasons; no duplicate ID. Its publication entry should be enriched **after PR #30 is integrated**, rather than copying unmerged records into this child PR.
- **RG-CS-014 — Duplicate Code** (open PR #30) already distinguishes a genuinely shared rule from superficially similar policies that ought not be unified. This book offers an additional _counterexample to indiscriminate DRY_, not a reason to create a second duplicate-code signal. Add its citation after integration if a precise source note is warranted.
- **RG-CS-002 — Large Class** (open PR #30) overlaps only when accumulation of independent actor-owned responsibilities is actually demonstrated; size alone does not qualify.

**Decision:** **0 new signals, 1 existing signal enriched.** No new standalone signal for 'one class, multiple actors' or 'shared helper' because the underlying defects are covered. Keep a note about the outstanding PR #30 source enrichments, without importing its unmerged files into PR #38.

### Chapter 8 — OCP: The Open-Closed Principle (supplied PDF pp. 70–74)

**Primary chapter claim:** extend supported behavior by adding new implementation code while minimizing modifications to existing stable policies. This is a change-cost principle, not an absolute zero-edit rule. The architectural technique combines SRP (separate reasons to change) and DIP (make dependencies point toward policies that must be protected).

**Source examples inspected:**

- **A Thought Experiment** (PDF pp. 70–71, Figure 8.1): add a printer-friendly output to an existing on-screen financial report. Report analysis is a separate reason to change from screen/print formatting (pagination, negative-number representation and headers). New formats should not force unnecessary modifications to financial-report calculations.
- **Component partitioning and directional dependencies** (PDF pp. 71–73, Figures 8.2–8.3): the report `Interactor` contains the central policies; a data mapper depends on the gateway interface rather than the report generator importing concrete database internals. `Presenter` and `View` components vary at the periphery, with source-dependency arrows protecting the more central policies. Distinguish **source-code dependencies** from runtime call flow.
- **Information Hiding** (PDF p. 74): the `FinancialReportRequester` interface prevents a controller from acquiring unwanted transitive knowledge of interactor internals such as `FinancialEntities`. This supports careful contract design, but is not by itself proof of uncontrolled public API growth, a private-file import violation, or vendor-specific API leakage.

**Established signals updated in this child PR:**

1. **AR-005 — Insufficient Functional Decomposition**: added a distinct Chapter 8 `supportingPublications` item and a bottom source note; detection/remediation now recognize genuinely distinct report calculation versus presentation changes.
2. **CC-009 — Base Abstraction Coupled to Concrete Derivatives**: added a distinct Chapter 8 `supportingPublications` item and a bottom source note; diagnosis traces source-code dependency arrows and whether concrete display/storage choices invade domain policy.
3. **CC-028 — Extensibility Model Mismatched to Actual Change Direction**: added a distinct Chapter 8 `supportingPublications` item and a bottom source note; recognizes an actual new output-format variation that would otherwise cause unnecessary changes to shared analysis.

**Other comparisons:** `AR-017` (Uncontrolled Public API Growth) relates to the information-hiding discussion, but the book's example does not establish growth of exports as that signal requires; `AR-018` concerns illegal private-file imports that are not demonstrated here; `CC-031` concerns third-party API leakage specifically, also not established by this example. No publication citations were attached to these partial matches merely on thematic similarity. No universal interface-per-class, zero-modification, or abstract-factory mandate.

**Decision:** **0 new signals; 3 existing signals enriched**, all with explicit supporting-publication entries. The cases have sufficient overlap with existing signals to avoid a redundant OCP signal.

### Chapter 9 — LSP: The Liskov Substitution Principle (supplied PDF pp. 75–79)

**Main claim:** substitutability concerns observable behavior of a consumer when a conforming implementation is replaced, **not** simply class inheritance or method names. The chapter deliberately moves from class hierarchies to interchangeable REST service contracts.

**Source examples inspected:**

1. **License/Billing (PDF pp. 75–76; Figure 9.1).** The `PersonalLicense` and `BusinessLicense` algorithms differ, but each honors `License.calcFee()` as used by `Billing`. This is an acceptable implementation variant, not a code smell.
2. **Square/Rectangle (PDF pp. 76–77; Figure 9.2).** A client may set `Rectangle` width and height independently and expect their product as the area. A `Square` that couples both setters violates that behavioral contract even though it exposes the expected method names. The defect is **false subtype substitutability**, not the word "Square" or the use of inheritance alone.
3. **Taxi-dispatch REST integration (PDF pp. 77–79).** An aggregator builds standardized dispatch requests to third-party services. One provider expects `dest` where the shared request contract specifies `destination`, creating provider-specific command formatting. The author describes special-case logic and a configuration-driven workaround. The issue is a broken shared **service interface contract**, even without object-oriented inheritance.

**Existing signals enriched directly in the owning [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30):**

- **RG-CS-007 — Refused Bequest** (`signals/refactoring-guru/code-smells/object-orientation-abusers/refused-bequest.md`): appended `Clean Architecture`, Chapter 9, pp. 75–77 to **supportingPublications**, plus a bottom book source note and precise detection/remediation for subtype invariants and client-visible expectations. Preserved the existing ID and Refactoring.Guru sources.
- **RG-CS-006 — Alternative Classes with Different Interfaces** (`signals/refactoring-guru/code-smells/object-orientation-abusers/alternative-classes-with-different-interfaces.md`): appended `Clean Architecture`, Chapter 9, pp. 77–79 to **supportingPublications**, plus a bottom book source note and guidance for comparing and adapting inconsistent REST request schemas. Preserved the existing ID and Refactoring.Guru sources.

**Other matches not treated as standalone findings:** **RG-CS-008** (Switch Statements) can describe the secondary provider-specific conditional, but the underlying problem is the contract mismatch and should be reported once. **CC-009** concerns reversed dependency direction rather than substitutability; **CC-028** concerns the cost of an unsuitable extension model. Neither receives a generic chapter citation in the absence of its particular diagnostic condition. A purposeful, correctly normalized vendor adapter is not inherently defective.

**Decision:** **0 new signals; 2 existing signals enriched in PR #30.** Since those documents are owned by another open PR, the source edits were made in **its existing branch**, not copied into PR #38. Chapter 9 is complete; PR #38's file diff will therefore show a ledger update, while the signal publication edits are in PR #30.

### Chapter 10 — ISP: The Interface Segregation Principle (supplied PDF pp. 80–82)

**Main claim:** consumers should not be required to depend on capabilities they do not use when that dependency imposes a real change, redeployment, or failure cost. The chapter's motivation extends from source-level interface segregation to architectural transitive dependencies. It explicitly distinguishes effects in statically typed languages like Java from the different source-dependency mechanics in dynamically typed languages.

**Specific source evidence (the supplied PDF):**

- **Figures 10.1 and 10.2 (pp. 80–81):** `User1`, `User2`, and `User3` call only `op1`, `op2`, and `op3`, respectively, but all originally depend on `OPS`. In the described Java-style compilation/deployment setup, changes to otherwise irrelevant operations may recompile/redeploy uninvolved consumers. Separate `U1Ops` / `U2Ops` / `U3Ops` interfaces can remove those unwanted source-level dependencies; this is a _mechanism_, not a universal one-interface-per-method rule.
- **ISP and Language (p. 81):** dynamic languages need not have those imported type declarations; do **not** attribute the same inevitable recompilation outcome to all language/build systems. Any runtime/binary/deployment coupling must be established separately.
- **ISP and Architecture; Figure 10.3 (pp. 81–82):** `System S → Framework F → Database D`. The framework binds the application to `D` even if some of its features are unused, potentially carrying unwelcome redeployment and failure exposure. This is an architectural dependency concern; confirm an actual unwanted and costly closure before recommending changes.

**Catalog comparison and decisions:**

1. **New CA-001 — Consumers Coupled to Unused Provider Capabilities.** Existing signals did not specifically cover **first-party clients depending on irrelevant operations** with a demonstrable rebuild/redeployment or runtime-failure consequence. Authored a standalone contextual signal, with investigation criteria, exceptions, conditional remediation, a `Clean Architecture` Chapter 10 `supportingPublications` entry and bottom **Clean Architecture — Robert C. Martin** source note. Its transitive framework case must be distinguished from pure package-size or vendor-leakage issues.
2. **Existing CC-031 — Third-Party API Details Leak Across Application Boundaries.** Added `Clean Architecture`, Chapter 10, pp. 80–81 to `supportingPublications`, a specific consumer-needs-only-part-of-provider-API detection check, and a bottom book source note. Applies where a **replaceable external API** is spread through application interfaces, not every large first-party provider.
3. **Existing DE-011 — Excessive Transitive Dependency Footprint.** Added `Clean Architecture`, Chapter 10, pp. 81–82 to `supportingPublications`, a concrete `S → F → D` transitive dependency diagnostic, and a bottom source note. Retains its **disproportionate footprint/cost** threshold; merely having a transitive dependency does not establish this signal.
4. **Not duplicates to create:** **AR-017** addresses uncontrolled public export _growth_, **AR-018** private-file import boundary violations, **AR-009** premature indirection, and **TY-012** heterogeneous contracts. None covers the precise internal unused-provider-capability change surface. `CC-031` and `DE-011` overlap only in special manifestations; **report the most diagnostic root cause once** rather than issuing CA-001 as an automatic additional finding.

**Decision:** **1 new, 2 existing enriched** directly in stacked [PR #38](https://github.com/KiT-Maverik/iron-bro/pull/38). All three documents cite this chapter in **supportingPublications**, retain prior records' identity and attribution, and explicitly discuss false positives. No unrelated package, database, API, or MCP changes.

### Chapter 11 — DIP: The Dependency Inversion Principle (supplied PDF pp. 83–86)

**Source claim (read from the supplied PDF):** maintain source-code dependencies toward _stable abstractions_ rather than _volatile concrete implementations_, especially where high-level business policy must withstand changes in infrastructure. The text explicitly says that a literal ban on concrete dependencies is unrealistic: stable platform facilities such as Java `String` can legitimately be referenced directly (PDF pp. 83–84).

**Specific mechanisms examined:**

- **Stable abstractions (p. 84).** Interface changes can compel implementations to change, but changes inside implementations often need not affect the interface. Martin argues for resisting volatile concrete dependencies; extending or overriding a volatile concrete can also inherit unstable source dependencies. An interface is not an automatic improvement if the implementation is stable and no useful boundary exists.
- **Factories (pp. 84–85, Figure 11.1).** The high-level `Application` calls `Service` through an interface and requests creation via `ServiceFactory.makeSvc`; `ServiceFactoryImpl` constructs `ConcreteImpl` on the concrete side. **Runtime call flow** may cross the boundary in a different direction from **source-code imports and references**, which point toward the abstract/policy side.
- **Concrete components (p. 85).** Some concrete references must remain: Martin explicitly accepts concentrating them in a small number of wiring components, typically a startup `main`. The book's illustrated `main` stores a factory in a global variable; that example is **not** evidence that an unscoped mutable global provider is universally safe or desirable.

**Catalog mapping, including exact publication edits:**

1. **CC-009 — Base Abstraction Coupled to Concrete Derivatives.** Added `Clean Architecture`, Chapter 11, PDF pp. 83–86 to `supportingPublications`, plus dependency-direction inspection guidance, a conditional stable-side contract remediation and bottom source note. The signal still requires an **intended** extensibility/stability boundary rather than rejecting every concrete import.
2. **CC-035 — Application Dependency Construction Embedded in Runtime Logic.** Added `Clean Architecture`, Chapter 11, PDF pp. 84–85 to `supportingPublications`, plus `ServiceFactory` / `ServiceFactoryImpl` construction mapping, composition-root recommendation and bottom source note. No factory hierarchy mandated when injecting an existing collaborator suffices.
3. **AR-009 — Premature Abstraction.** Added `Clean Architecture`, Chapter 11, PDF pp. 83–84 to `supportingPublications`, plus an explicit counterexample to **over-applying DIP**: stable standard-library concretes do not automatically need an interface. This supports the existing signal's false-positive boundary, not a blanket anti-abstraction claim.

**Not promoted:** a generic "depends on concretions" rule, a special finding for inheriting or overriding any concrete class, and a global-factory warning derived from the book's Figure 11.1; those would lack independent, contextual defect evidence. **CC-048** already investigates demonstrably unsafe mutable global provider selection, but this chapter itself does not allege such a defect in its own example. **CC-031** concerns third-party API leakage, which is not the demonstrated failure mechanism here; no Chapter 11 attribution added to it. Preserve the distinctions among the three edited signals.

**Decision:** **0 new, 3 existing enriched** in this stacked PR, with chapter-specific `supportingPublications`, source notes, and contextual diagnostic guidance. No backend/MCP/database changes.

### Chapter 12 — Components (supplied PDF pp. 88–92)

**Original chapter content:** components as deployment units (JAR, gem, DLL and analogous source/binary aggregates), followed by the evolution from absolute memory addresses to relocatable object files, linkers and dynamically linked plugins. The example PDP-8 memory layouts illustrate historical tool constraints, rather than a current source-level flaw with a reliable detection threshold.

**Decision:** **0 new, 0 enriched.** Do not promote historical loading strategies, static/dynamic linking choices or a blanket "every package must be independently deployable" preference to unconditional Iron Bro signals. Concrete release/cohesion and dependency problems are addressed by Chapters 13–14.

### Chapter 13 — Component Cohesion (supplied PDF pp. 93–97)

**Three distinct chapter principles, with contextual outcomes:**

- **Reuse/Release Equivalence (REP, pp. 93–94):** independently consumed reusable components need coherent, identifiable releases and change information so consumers can decide when to upgrade. **Created CA-002 — Reusable Component Lacks a Consumable Release Contract.** Evidence requires actual independent consumers without adequate release/compatibility mechanisms; a lockstep-monorepo package does not automatically qualify.
- **Common Closure (CCP, pp. 94–95):** classes changing for the same reasons should be grouped to limit coordinated component releases. **Enriched AR-005** with an explicit Chapter 13 `supportingPublications` entry, component-scale change-history test and conditional grouping remedy. No class count or arbitrary release-unit size threshold.
- **Common Reuse (CRP, pp. 95–96):** consumers should not acquire a release dependency on classes they do not use; classes genuinely reused together (e.g. container with iterators) should remain cohesive. **Enriched CA-001** with its own Chapter 13 `supportingPublications` entry, concrete package-consumer test and source note.
- **Tension diagram (pp. 96–97, Fig. 13.1):** REP/CCP encourage larger components and CRP smaller ones. The book explicitly treats their balance as varying with project maturity, not a single optimum package size.

**Decision:** **1 new, 2 enriched** in PR #38. Independent component versioning is distinct from `DE-007` (unnecessarily divergent dependency versions); overbroad consumer dependency is covered by `CA-001`, not duplicated.

### Chapter 14 — Component Coupling (supplied PDF pp. 98–115)

**Evidence and mapping:**

- **Acyclic Dependencies Principle (ADP, pp. 98–103; Figs. 14.1–14.4):** a new `Entities → Authorizer` dependency completes a cycle through `Interactors`, invalidating previously independent build, testing and component release. **Created CA-003 — Circular Component Dependencies Defeat Independent Changes**, with graph-based detection and two context-dependent remedies (dependency inversion or shared component), not a prohibition on object-level runtime mutual references.
- **Stable Dependencies Principle (SDP, pp. 104–109; Figs. 14.5–14.11):** high-dependents components become hard to change; importing a volatile component from a stable one propagates otherwise isolated revisions. **Created CA-004 — Stable Components Constrained by Volatile Dependencies** for proven change propagation. **Enriched CC-009** with the `Stable → Flexible` inversion example and a distinct Chapter 14 `supportingPublications` entry.
- **Stable Abstractions Principle (SAP, pp. 110–114; Figs. 14.12–14.15):** the _Zone of Pain_ concerns **volatile** highly concrete/high-dependents packages; the _Zone of Uselessness_ concerns abstract components with no dependents or implementations. **Enriched AR-009** with its own Chapter 14 `supportingPublications` entry and a targeted detection for orphaned abstractions. These are not numeric hard-fail rules.
- **Metric limitations:** the text defines `I = fanOut/(fanIn+fanOut)`, `A = Na/Nc`, `D = |A+I−1|`; **p. 114 explicitly describes the metrics as imperfect**, and p. 112 cites stable concrete string facilities as a legitimate exception. Do not equate positional stability with empirical change frequency or treat a graph number alone as a defect.

**Decision:** **2 new, 2 enriched** in PR #38. `CA-003` addresses component cycles; `CA-004` addresses asymmetric volatility; `CC-009` remains narrower (base/policy depends on a concrete derivative); `AR-009` concerns unjustified abstraction. Do not raise all for one root cause.

### Chapter 15 — What Is Architecture? (supplied PDF pp. 117–124)

**Main thesis:** architecture serves development, deployment, operation and maintenance, keeping practical technology choices open where possible; a working application can still have expensive maintenance/deployment constraints. Concrete examples include device-independent output (printer vs magnetic tape) and removal of hardcoded disk cylinder/head/sector details. The author also acknowledges that a small team can reasonably build a monolith, while a large organization may need stronger component boundaries.

**Direct mappings:**

- **Enriched CC-009** with Chapter 15 `supportingPublications` and device/physical-addressing evidence where business rules are coupled to replaceable infrastructure.
- **Enriched AR-009** with Chapter 15 `supportingPublications` and the caveat that an early DI framework, web transport or database commitment may be unjustified when it constrains policy, not that specific frameworks are always wrong.
- **Deployment counterexample (p. 119):** excessive microservice interconnection and startup configuration can create errors and deployment cost. It is documented together with the detailed decoupling-mode analysis of Chapter 16 in **CA-005**; do not treat this chapter as a second new signal ID.

**Decision:** **0 separately new, 2 existing enriched**; `CA-005` carries additional Chapter 15 attribution. No signal for "architects must write code" or the blanket claim that every framework choice must be deferred.

### Chapter 16 — Independence (supplied PDF pp. 125–132)

**Main mechanisms:**

- **Use-case visibility and separate change drivers (pp. 125–129):** the application should make key use cases discoverable; UI, application-specific rules, domain rules and storage can change for different reasons. Distinguish horizontal layers and vertical add-/delete-order use-case slices. **Enriched AR-005** with Chapter 16 publication and change-driver diagnostics; no duplicate generic 'separate concerns' signal.
- **Deployment modes and operational cost (pp. 126–132):** the book distinguishes **source-level**, **independently deployable unit** and **network service-level** decoupling. It explicitly criticizes choosing services by default when the extra distributed boundary has no compelling requirement, while acknowledging that some workloads truly need service isolation. **Created CA-005 — Unnecessary Remote Service Boundary**, with `supportingPublications` citations to both Chapters 15 and 16, concrete overhead detection, legitimate scaling/security/team exceptions, and bottom author attribution.
- **True versus accidental duplication (pp. 129–130):** a real duplicate is expected to need the same future edit; look-alike screens or operations owned by independent use cases can diverge and should not automatically be merged. **Enriched RG-CS-014 — Duplicate Code directly in its owning [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30)** with Chapter 16 citation, diagnostics and bottom source note (not copied into #38).
- **Database record versus view model (p. 130):** identical current fields can legitimately represent separately evolving persistence and presentation contracts. **Enriched AR-016 — Unnecessary Data Transformation** with Chapter 16 citation and false-positive guidance; do not remove a meaningful boundary mapping merely to reduce apparent duplication.

**Decision:** **1 new, 3 existing enriched** (two directly in PR #38; RG-CS-014 in PR #30). A genuinely justified monolith, plugin, microservice or database-to-view mapping is not an Iron Bro finding by default.

## Batch summary — Chapters 12–16

**Five chapters reviewed; 4 new signals (CA-002–CA-005); 6 existing documents enriched:** AR-005, CA-001, CC-009, AR-009, AR-016 (all in PR #38), and RG-CS-014 (in PR #30). Every enriched document now has a chapter-specific **Clean Architecture** item in `supportingPublications` and a bottom source note. Files changed are limited to source-based signal documents and this chapter ledger, with the one external-PR attribution edit as documented.

### Chapter 17 — Boundaries: Drawing Lines (supplied PDF pp. 133–143)

**Primary claim:** draw architectural change boundaries around business rules so their source code does not import delivery, persistence or framework choices. Unlike a blanket plug-in mandate, the author offers concrete examples of both _premature costly isolation_ and _deliberate inexpensive policy separation_.

**Evidence examined:**

- **The 'sad stories' (pp. 134–135):** a product uses three physically separated tiers and numerous serialization/messages, although later deployments remain on one server; adding a small field requires coordinated protocol and class edits. Another organization adopts service infrastructure requiring many unrelated fields, queues and supporting servers for one contact creation. The author explicitly states that a service architecture **is not inherently wrong**.
- **FitNesse (pp. 135–137):** the `WikiPage` contract isolates application wiki operations from the choice among `MockWikiPage`, `InMemoryPage`, `FileSystemWikiPage` and a customer-contributed `MySqlWikiPage`. The example supports delayed storage choice and fast tests without a live database, not a universal recommendation to write a custom web server.
- **Database and GUI boundaries (pp. 137–142, Figs. 17.1–17.6):** `DatabaseAccess` implements an application-facing `DatabaseInterface`; business rules do not import the concrete database or GUI. Lower-level plugins depend toward business policies. Boundaries correspond to independently changing concerns, not necessarily remote processes.

**Catalog mapping:** **CC-009** enriched with Chapter 17 publication and database/UI plugin import evidence; **CA-005** enriched with Chapter 17 publication and the cost of unjustified network tiers; **TE-006** enriched with Chapter 17 publication and the ability to test the application independently of a database. The example of unnecessary serialized multi-tier conversation additionally supports the new **CA-006** (authored with Chapter 18). The source does _not_ imply that each system should defer every database or framework decision.

**Decision:** **0 separately new; 3 existing enriched**; Chapter 17 also appears in **CA-006**'s supporting publications.

### Chapter 18 — Boundary Anatomy (supplied PDF pp. 144–148)

**Primary claim:** boundaries share the requirement to control **source dependencies**, but their **physical** crossing costs differ. The book distinguishes functions in a monolith, dynamically loaded deployment components, threads (scheduling mechanisms, **not** architectural boundaries), local processes with IPC, and network services. Within one address space call frequency can be high; process/service boundaries incur serialization, switching and/or network latency (pp. 145–148).

**Evidence and mapping:** Figures 18.1–18.2 distinguish runtime call direction from compile-time dependency direction and where shared data contracts are owned. **CC-009** enriched with explicit Chapter 18 source citation. **CA-005** enriched with the different costs of physical separation. **Created CA-006 — Chatty Cross-Process Boundary**, with Chapter 17–18 citations, evidence checks for repeated synchronous calls, and conditional batching/aggregation remedies. CA-006 applies even when **keeping the separate service is justified**, unlike CA-005; do not report both for the same root cause.

**Decision:** **1 new, 2 existing enriched.** No signal against monoliths, function pointers, local processes or threads merely due to the chosen implementation.

### Chapter 19 — Policy and Level (supplied PDF pp. 149–152)

**Primary claim:** policies can be grouped by what changes together; a higher-level policy is farther from the application's input/output mechanics. The `Translate`/encryption example (Figs. 19.1–19.3) separates a stable transformation policy from `ConsoleReader` and `ConsoleWriter` and reverses source imports so lower-level adapters depend on the policy. Actual runtime data flows need not match source-code dependency arrows.

**Catalog mapping:** enriched **CC-009** with the direct import-direction example, **CA-004** with the stable-policy-versus-volatile-driver change-propagation test, and **AR-005** with grouping-by-real-reasons-for-change. Each document has a Chapter 19 `supportingPublications` item and source note. Avoid making the author's 'distance from I/O' definition a hard-coded stability ranking or requiring an interface for stable I/O operations without a real change boundary.

**Decision:** **0 new, 3 existing enriched.** The mechanisms are already diagnosable under the corresponding signal IDs.

### Chapter 20 — Business Rules (supplied PDF pp. 153–157)

**Distinct concepts:** **Critical Business Rules** and **Critical Business Data** exist independently of automation (e.g., loan interest), and can be grouped into a domain **Entity** (pp. 153–154). Application-specific **Use Cases** coordinate Entities and contain rules about the automated workflow (e.g., gathering and validating loan-application information; pp. 154–155). Entities are higher-level and do not import use cases (p. 156). Use-case request/response data should not derive from framework `HttpRequest`/`HttpResponse`, nor pass entire Entity objects simply because fields look similar (p. 156).

**Direct supporting-publication edits:**

- **CC-009** — the dependency direction **Use Case → Entity**, not Entity → application-specific use case.
- **CC-027** — keep genuinely reusable critical business rules independent of ORM/table-row lifecycle; a cohesive CRUD Active Record is still an exception.
- **CC-031** — `HttpRequest` and `HttpResponse` leaking into independently intended use-case contracts are a specific third-party framework coupling mechanism; ordinary transport handlers remain free to use them.
- **AR-016** — DTO/Entity mapping that preserves separate change drivers is **not** automatically an unnecessary conversion.
- **AR-005** — distinguish change drivers of critical business policy from application workflow orchestration without mechanically extracting every method.

**Decision:** **0 new, 5 existing enriched.** Avoid creating another generically named 'business rules must be pure' or 'every entity requires its own layer' record.

### Chapter 21 — Screaming Architecture (supplied PDF pp. 158–160)

**Primary claim:** high-level organization should communicate **what the application does** through discoverable use cases, not merely which framework implements it. An application should remain as independent as practical from the delivery framework, and its use cases should be testable without running web servers or connecting databases (p. 160).

**Catalog comparison:** **created CA-007 — Application Use Cases Obscured by Framework-Centric Organization** for a _confirmed_ loss of discoverable domain ownership and demonstrable navigation/change cost. It differs from **AR-004** (a layout that disregards chosen stack conventions), **AR-005** (entangled code responsibilities), **TE-006** (production design blocks focused tests) and **CC-009** (incorrect source dependency direction). A conventional framework route directory alone **does not** trigger CA-007; a feature index or clear application-service navigation can make it appropriate. **Enriched TE-006** with explicit Chapter 21 publication and the no-web-server/no-database use-case testability example.

**Decision:** **1 new, 1 existing enriched.** No new signal imposing a particular Clean Architecture folder tree or requiring every feature to support console delivery.

## Batch summary — Chapters 17–21

**Five chapters reviewed; 2 new signals (CA-006–CA-007); 8 distinct existing documents enriched in PR #38:** **CC-009**, **CA-005**, **TE-006**, **CA-004**, **AR-005**, **CC-027**, **CC-031**, **AR-016**. Some existing documents legitimately gain citations to multiple chapters, because the book supplies different concrete supporting examples. Each has one or more exact chapter entries in **supportingPublications** with the official Pearson book link, additional source-based diagnostic guidance and a bottom author/source note. No signal changes in PR #30 were needed for this batch; existing code-smell records were considered for overlap.

### Chapter 22 — The Clean Architecture (supplied PDF pp. 161–166)

**Source mechanics:** Figures 22.1–22.2 show `Entities`, `Use Cases`, `Interface Adapters` and `Frameworks and Drivers` as a **schematic** hierarchy (p. 164 explicitly allows a different number of layers). Source imports of inner policy must not depend on outer framework details. A use-case `OutputBoundary` is implemented by an outer `Presenter` despite the outward flow of runtime control. The author shows a `DatabaseAccessInterface` implemented by concrete storage and requires boundary-crossing data to be plain inputs/outputs, **not** framework-owned row objects (pp. 164–165).

**Reused signals:** **CC-009** received a distinct Chapter 22 `supportingPublications` item and notes about the source-dependency direction of output ports. **CC-031** received a chapter citation and concrete diagnosis for ORM/database row data leaking inward. **AR-016** received a citation and a positive counterexample: adapting `OutputData` through `Presenter` into a formatted `ViewModel` (Figure 22.2) can be a meaningful transformation, not automatically redundant copying.

**Decision:** 0 new, 3 existing enriched. No unconditional four-ring architecture, one-interface-per-class requirement, or rejection of intentional small framework-native apps.

### Chapter 23 — Presenters and Humble Objects (supplied PDF pp. 167–170)

**Source mechanics:** the **Humble Object** pattern places deterministic work in easily testable collaborators while keeping hard-to-test view, database adapter and service listener behavior thin. The source's `Presenter` formats Date/Currency objects into strings, color/enablement flags, and other view-ready data; `View` transfers those values into UI controls (p. 168). Database gateways expose application-required operations; the persistence implementation and service listener perform boundary I/O and mapping (pp. 168–169).

**Reused signals:** **TE-006 — Insufficient Testability by Design** received a Chapter 23 book citation, a concrete Presenter/View diagnosis and testing/remediation guardrails. **AR-016** received a Chapter 23 citation explaining why a use-case-to-view-model or DB adapter conversion can be justified when it protects a genuine boundary.

**Decision:** 0 new, 2 enriched. The problem of testable presentation decisions trapped in imperative UI code is already diagnosable under TE-006; do not create a duplicate UI-specific ID. A passive view is an example, **not** a universal framework prohibition.

### Chapter 24 — Partial Boundaries (supplied PDF pp. 171–173)

**Source mechanics:** Martin compares a full reciprocal boundary to (1) a separately designed interface compiled/deployed together, (2) a **one-dimensional Strategy** port, and (3) a simple **Facade**. These options have very different release and maintenance costs. Figure 24.1 includes a dotted **`Client → ServiceImpl` backchannel** bypassing the declared `ServiceBoundary` interface. Figure 24.2 explicitly acknowledges that a facade has transitive implementation dependencies and no dependency inversion guarantee.

**Catalog decisions:**

- **Created CA-008 — Declared Architectural Boundary Bypassed by Backchannel Dependencies.** It requires proof of a real intended boundary, an actual bypass, and consequential loss of isolation. This differs from **AR-018** (private-file import path), **CC-009** (stable base importing its concrete derivative) and **CA-003** (cross-component dependency cycles). No finding is warranted just because a facade knowingly offers convenience without promising component isolation.
- **Enriched AR-009 — Premature Abstraction** with a Chapter 24 publication and explicit cost/benefit evidence: an early full boundary can be too expensive, while a partial seam can be a reasonable temporary choice if a real future variation is credible.

**Decision:** 1 new, 1 existing enriched. Do not require full reciprocal interfaces for every potential plugin.

### Chapter 25 — Layers and Boundaries (supplied PDF pp. 174–180)

**Source mechanics:** the **Hunt the Wumpus** example first isolates `GameRules` from language, text delivery and data storage (Figures 25.1–25.4). It then splits game mechanics (`MoveManagement`) from higher-level player health/win-loss policy (`PlayerManagement`); for a hypothetical multiplayer scenario, `PlayerManagement` can be hosted remotely (Figures 25.6–25.7). The final discussion cautions that both speculative full boundaries and missing a newly necessary boundary can be costly; the footnote states the 200-line game **would not warrant** this full architecture.

**Reused signals:** **CC-009** received an independent chapter citation for ownership of ports and inward source dependencies. **AR-005** received a citation and a separate-policy change-driver investigation. **AR-009** received Chapter 25 evidence for the cost of premature separation and continuous reevaluation. **CA-005** received a book citation as a **false-positive counterexample**: some remote state ownership is justified by real multiplayer coordination, so a service boundary must not be condemned on its name or network transport alone.

**Decision:** 0 new, 4 enriched. Do not turn a deliberately exaggerated example into a universal layering or microservice rule.

### Chapter 26 — The Main Component (supplied PDF pp. 181–184)

**Source mechanics:** the `Main` component is a **low-level composition plugin**, the place where an app selects concrete factories, strategies, I/O resources, environment configuration and startup state before handing control to higher-level policy. The chapter's example instantiates a `HtwFactory`, loads strings, prepares game state and interprets console commands. It permits different composition configurations for development, test, production, countries or clients.

**Reused signal:** **CC-035 — Application Dependency Construction Embedded in Runtime Logic** received Chapter 26 in `supportingPublications`, diagnostic guidance distinguishing infrastructure bootstrap from ordinary domain object creation, and an explicit source note. The example's use of static/global fields is **not** presented by the book as a defect; do not attribute a new global-state warning to it.

**Decision:** 0 new, 1 enriched; `CC-048` remains the separate investigation for harmful unscoped mutable provider selection.

## Batch summary — Chapters 22–26

**Five chapters reviewed; 1 new signal (CA-008); 8 distinct existing documents enriched:** **CC-009**, **CC-031**, **AR-016**, **TE-006**, **AR-009**, **AR-005**, **CA-005**, **CC-035**. Every confirmed existing signal has a Chapter 22–26 _Clean Architecture_ source entry in `supportingPublications` with exact supplied-PDF page references and the official publisher URL; substantive source notes and qualified diagnostic/remediation language were added where useful. No files were copied from or edited in PR #30 for this batch. Earlier source entries and signal IDs were retained.

### Chapter 27 — Services: Great and Small (supplied PDF pp. 185–191)

**Source analysis:** Martin distinguishes **physical process/service boundaries** from the **architecturally significant policy/dependency boundaries** inside each component or service. Services isolate variables but not necessarily _shared data semantics_: a field added to a record shared between services can require coordinated edits (p. 186). Their separate deployments do **not** prove independent feature release.

**Taxi/Kitty example (pp. 187–191; Figures 27.1–27.4):** TaxiUI, TaxiFinder, TaxiSelector and TaxiDispatcher must all change to deliver kittens with special supplier and driver-allergy rules. The book contrasts functionally split services with distinct feature-specific strategy components (Rides/Kittens) that can be plugged into appropriately bounded services. This is not evidence that microservices are always a mistake; the book explicitly permits services for scaling and process/platform separation.

**Existing-signal decisions:**

- **RG-CS-012 — Shotgun Surgery** was directly enriched in its **owning [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30)** with an exact Chapter 27 `supportingPublications` entry, a test for the _same business variation_ being scattered across multiple services, contextual remediation and a bottom book note. Mere coordinated deployment does not count.
- **CC-028 — Extensibility Model Mismatched to Actual Change Direction** was enriched in PR #38 with a separate Chapter 27 citation and guidance for feature variants cutting across stable service stages. A strategy/plugin is justified by observed extension pressure, not automatically by service count.
- No extra 'microservices violate architecture' or 'services must have an internal plugin framework' signal. **CA-005** already covers actually unjustified remote boundaries, which this chapter does **not** establish for every taxi service.

**Decision:** **0 new, 2 existing enriched** across PR #30 and PR #38. Keep service deployment independence distinct from actual policy change independence.

### Chapter 28 — The Test Boundary (supplied PDF pp. 192–194)

**Source analysis:** tests are an outer system component depending inward on production code, but production code need not depend on tests. The 'Fragile Tests Problem' (p. 193) includes business-rule tests that navigate a volatile login/GUI structure just to reach policy. Structural coupling (p. 194) includes suites that mirror every production class and private method, creating false failures after harmless refactors. Martin also proposes a testing API capable of setting up states, substituting costly storage and **bypassing security** for tests. He explicitly warns that those privileges can be dangerous if shipped to production (p. 194).

**Reused signals, each with Chapter 28 in `supportingPublications`:**

- **TE-011 — Implementation-Coupled Tests:** expanded to tests mirroring private class/method structure, requiring concrete churn when behavior has not changed.
- **TE-006 — Insufficient Testability by Design:** expanded to meaningful business tests that require GUI navigation solely because the application has no stable, focused testing/use-case seam.
- **SE-010 — Development Configuration Leakage:** expanded to truly dangerous privileged test-control endpoints and security bypass hooks that accidentally remain reachable by untrusted production callers. This is a production-access diagnosis, **not** a requirement to deploy test bypasses or proof that a safe test interface is intrinsically vulnerable.

**Decision:** **0 new, 3 existing enriched**. Testing API is an optional method to decouple tests; don't turn this into a blanket mandate to expose private methods or create production security bypasses.

### Chapter 29 — Clean Embedded Architecture (James Grenning; supplied PDF pp. 195–207)

**Source attribution:** Chapter **29 is written by James Grenning**, within Robert C. Martin's _Clean Architecture_. The source's distinction between 'software' and 'firmware' is primarily about **hardware/platform dependence**, not storage medium (pp. 195–196).

**Concrete source examples and remediation:** application message parsing is mixed with UART register access (pp. 196–197); a mixed source file contains `calc_RPM`, measurement averaging, interrupts, ADC and FLASH persistence (pp. 197–199). The _Target-Hardware Bottleneck_ (pp. 199–200) prevents testing independent app policy until real boards work. Grenning proposes **HAL** for device functions (pp. 200–202), **PAL** for processor/toolchain-specific types and registers (pp. 202–204), **OSAL** for RTOS changes and off-target substitution (pp. 204–206). Finally, scattered `#ifdef BOARD_V2` definitions can duplicate a shared platform-selection decision (p. 207). The recommendations **do not prohibit** drivers accessing registers, time-critical code, or conditional compilation localized to one platform adapter.

**Catalog mapping:**

- **Created CA-009 — Embedded Application Policy Coupled to Device or RTOS Details** in PR #38, with precise Chapter 29 `supportingPublications`, actual hardware-leakage/off-target detection, conditional HAL/PAL/OSAL remedies, hardware-performance exceptions and bottom **James Grenning** attribution. This specifically targets meaningful embedded application policy bound to silicon/toolchain/RTOS details, not every device driver.
- **AR-005 — Insufficient Functional Decomposition:** enriched with Chapter 29's mixed algorithm/ISR/FLASH file and verification of distinct change drivers.
- **TE-006 — Insufficient Testability by Design:** enriched with a separate Chapter 29 citation and host/off-target test seam analysis; real hardware-timing guarantees still need on-target tests.
- **RG-CS-014 — Duplicate Code**, enriched directly in its existing [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30), now cites Chapter 29 and distinguishes repeated platform-selection _policy_ from a justifiable localized `#ifdef` in a target driver.
- **CC-009**, **CA-004**, and **TE-006** can describe general overlap, but should not all be reported for one real silicon-dependent root cause; prefer the most diagnostic evidence.

**Decision:** **1 new, 3 existing enriched** (two in PR #38, one in PR #30). Attribution remains faithful to the guest chapter author.

### Chapter 30 — The Database Is a Detail (supplied PDF pp. 209–213)

**Source analysis:** Martin insists that the application's **data model** is architecturally important, while choosing a relational engine, file storage, SQL table layout or indexing mechanism is an implementation concern. He explicitly criticizes ORM/table-row types leaking into application use cases and UI code (p. 210). The chapter's historical disk latency and 'all data in RAM' argument are context and predictions, not facts to turn into a contemporary signal or a benchmark.

**Critical counterexample (pp. 212–213):** the author's startup adopted an RDBMS despite an engineering argument for random-access files because **customers expected a database**. He admits the customer requirement was real and suggests separating the database integration from core policy rather than rejecting customer needs. Do not infer that the presence of SQL/RDBMS is ever by itself a code defect.

**Existing documents enriched with Chapter 30 source entries:**

- **CC-031 — Third-Party API Details Leak Across Application Boundaries:** a persistence framework's row/query types escaping from adapters into domain/use-case contracts.
- **AR-016 — Unnecessary Data Transformation:** meaningful mapping between storage representation and domain model is a **legitimate exception** even if fields initially match.
- **CC-009 — Base Abstraction Coupled to Concrete Derivatives:** a higher-level use-case contract should not import the replaceable concrete storage framework when actual independent evolution is required.

**Decision:** **0 new, 3 existing enriched**. No new 'using a relational database is wrong' or 'SQL must be replaced with in-memory collections' signal.

### Chapter 31 — The Web Is a Detail (supplied PDF pp. 214–216)

**Source analysis:** web GUI is a delivery/I/O mechanism, and the industry has repeatedly moved work between browser and server. The author argues for separating durable business-use-case rules from GUI framework choices. Importantly, he concedes that fine-grained UI interaction can be necessarily browser-specific; the feasible boundary is a **complete use-case input structure → business operation → output structure** (p. 216), not a universal abstraction around every event/drag-and-drop widget.

**Existing documents enriched with Chapter 31 `supportingPublications`:**

- **FE-004 — Business Logic Embedded in UI:** concrete test for business decisions trapped in rendering or framework handlers even when an independent desktop/batch/mobile caller would need the same rule; UI-specific display logic remains an exception.
- **CC-009 — Base Abstraction Coupled to Concrete Derivatives:** evidence for misplaced source imports from stable application policy to replaceable web/desktop implementation details, while preserving legitimate transport-specific behavior in adapters.

**Decision:** **0 new, 2 existing enriched**. No ban on JavaScript, rich web UIs, SSR, full-stack frameworks or framework-native CRUD code without proven domain/change isolation needs.

## Batch summary — Chapters 27–31

**Five chapters reviewed; 1 new signal (CA-009); 11 distinct existing documents enriched**, including two owned by PR #30:

- **In [PR #38](https://github.com/KiT-Maverik/iron-bro/pull/38):** CC-028, TE-011, TE-006, SE-010, AR-005, CC-031, AR-016, CC-009, FE-004.
- **In [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30):** RG-CS-012, RG-CS-014.

Every changed existing signal received at least one verified Chapter 27–31 _Clean Architecture_ `supportingPublications` entry (Chapter 29 is attributed to its author **James Grenning**) plus a bottom source note and chapter-specific diagnostics/false-positive checks. Prior citations, signal identities and provenance were preserved. No changes to application API, database, or MCP implementation.

### Chapter 32 — Frameworks Are Details (supplied PDF pp. 217–219)

**Source evidence:** Martin distinguishes a useful framework from a sound application architecture, describes asymmetric commitment to framework internals (pp. 217–218), and recommends keeping framework-owned base classes, annotations and infrastructure choices out of independently evolving core business policy (p. 219). He explicitly permits Spring dependency injection when its configuration stays in low-level `Main`, and acknowledges that some framework or standard-library commitments may be deliberate and unavoidable.

**Existing matches:** **CC-031** now has a Chapter 32 `supportingPublications` entry, a direct inspection of framework API/base types leaking across independently intended application boundaries, and a bottom source note. **CC-035** now cites the book's Spring/`Main` example and distinguishes composition/bootstrap from ordinary application behavior. No unsupported claim that using Spring, frameworks, inheritance or annotations is itself a defect.

**Decision:** **0 new, 2 existing enriched**.

### Chapter 33 — Case Study: Video Sales (supplied PDF pp. 220–224)

**Source evidence:** the sample video-sales product distinguishes Author, Purchaser, Viewer and Administrator as sources of actor-driven change (Figure 33.1), then sketches controllers, interactors, presenters and views separated by actor and policy role (Figure 33.2). Runtime control proceeds controller → interactor → presenter → view, while source dependencies follow the intended stable policy direction. Crucially, the author explicitly says these **potential build components need not be deployed as individually separate JARs or DLLs**: several grouping options remain valid (p. 223). He also states the illustrated use-case inventory is intentionally incomplete (p. 222).

**Existing matches:** **AR-005** enriched with actor-specific change-driver diagnostics and exception for actual shared invariants; **CC-009** enriched with runtime-call-versus-source-import direction and contract ownership. Both have Chapter 33 `supportingPublications` entries, detailed evidence and bottom source notes. No new signal for "a different architecture diagram" or a requirement to create separate modules for each depicted box.

**Decision:** **0 new, 2 existing enriched**.

### Chapter 34 — The Missing Chapter, **by Simon Brown** (supplied PDF pp. 225–239; notes p. 240)

**Source evidence:** Brown compares **package by layer**, **package by feature**, **ports and adapters** and his **package by component** approach using the same order-viewing use case (Figures 34.1–34.6). The explicit problem is not any single folder structure; it is that ordinary Java visibility permits `OrdersController` to bypass `OrdersService` and query `OrdersRepository` directly, even though all dependency arrows still point down and there is no graph cycle (pp. 231–233). The result can bypass domain/security behavior belonging to the service. Brown **explicitly allows intentional CQRS queries as an exception** (p. 231). Figures 34.7–34.8 show how public implementation classes negate package-level encapsulation; p. 238 discusses Java modules and explicit publication. Figure 34.9 warns that one permissive infrastructure package can allow controller-to-database shortcuts (_Périphérique anti-pattern_).

**Existing matches, with author-accurate chapter citations and source notes:**

- **AR-017 — Uncontrolled Public API Growth:** Chapter 34 supports narrowing publicly accessible implementation types where an intentional component contract needs protection. A broad public SDK is not automatically a defect.
- **CA-008 — Declared Architectural Boundary Bypassed by Backchannel Dependencies:** `OrdersController → OrdersRepository` bypassing the sanctioned service is a direct source example. Require actual policy-boundary consequences; preserve authorized CQRS and test/composition paths.
- **CA-007 — Application Use Cases Obscured by Framework-Centric Organization:** layered technical buckets can hide order-specific workflows, whereas feature/component-oriented navigation can reveal domain ownership. Keep this only as a _demonstrated discoverability problem_; package-by-component is not mandatory.

**Decision:** **0 new, 3 existing enriched**. **Simon Brown** is the chapter author, not Robert C. Martin.

### Appendix A — Architecture Archaeology (supplied PDF pp. 242–273; notes p. 274)

**Source format:** Martin's **autobiographical history**, not an additional standalone set of rules. It reviews projects from the 1960s through early 1990s. Only stories with concrete, recognizable present-day code risks were mapped to signals.

**Verified illustrative cases:**

- **Union Accounting / early overlays (pp. 247–248):** applications used a fixed output contract while the supervisor could invoke them through a common entry address without importing their implementation; historic evidence for the distinction between runtime control and source dependency.
- **4-TEL EPROM vectors (pp. 253–254):** stable vectors allowed patching and replacement of individual chips instead of replacing all 30 every time the executable layout changed. **CC-009** gained an Appendix A source entry contextualizing genuine plugin/independent replacement boundaries.
- **4-TEL SAC modem coupling (pp. 255–256):** raw modem commands were spread throughout business and UI code, forcing an elaborate command-translation hack when modem hardware changed. **CA-009** gained an Appendix A citation, explicit change-path detection and source note. This corroborates embedded policy/hardware coupling, not a ban on low-level drivers.
- **VRS / UNIFY (pp. 263–264):** SQL and vendor API usage was scattered through application C code. A later UNIFY replacement attempt was abandoned and ongoing vendor maintenance became necessary. **CC-031** gained an Appendix A supporting publication and an upgrade/migration-fanout diagnostic.
- **ROSE (pp. 270–271):** traditional GUI → representation → manipulation → database source dependency direction and an intrusive OO database framework contributed to coupling; the author's description of excessive layers also cautions against over-architecture. **CC-009** and **AR-009** gained contextual supporting evidence.
- **ETS exam vignettes (pp. 272–273):** a framework generalized from the first vignette did not fit subsequent applications. A redesigned framework tested against several concrete vignette implementations then proved reusable. **AR-009** gained a source entry and specific test for abstractions prematurely derived from one consumer.

**Not promoted:** historical programming languages, disk/EPROM hardware, precise story line counts, C++/OO library choices, or the author's business outcomes do not by themselves establish a modern code defect. The examples are source provenance, not numeric thresholds.

**Decision:** **0 new; 4 existing enriched (AR-009, CC-009, CC-031, CA-009).**

### Closing editorial follow-up — Chapter 7 confirmation in PR #30

During the final cross-PR coverage review, two previously deferred citations from **Chapter 7, SRP** (supplied PDF pp. 64–69) were filled directly in [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30):

- **RG-CS-010 — Divergent Change:** the Employee module combines payroll, HR hours reporting and persistence policies for separate actors, increasing change and merge risk.
- **RG-CS-014 — Duplicate Code:** the shared `regularHours` helper incorrectly assumes CFO and COO calculations have the same future obligations; this strengthens the **false-positive guard against accidentally coupling independent rules through deduplication**.

Each has a distinct _Clean Architecture_ Chapter 7 `supportingPublications` entry and bottom source note. These records remain in their **owning open PR #30**, not copied into #38.

## Completed source-extraction review

- **34/34 numbered chapters and Appendix A reviewed against the uploaded PDF**. The source of Chapter 29 is **James Grenning** and Chapter 34 **Simon Brown**, each credited individually; Appendix A is Martin's autobiography.
- **9 distinct new signals**: `CA-001`–`CA-009`, all in [PR #38](https://github.com/KiT-Maverik/iron-bro/pull/38).
- **15 other, previously existing signal documents enriched in PR #38**, including architecture, clean-code, dependencies, frontend, security and testing; **5 distinct Refactoring.Guru documents enriched in PR #30** (`RG-CS-006`, `RG-CS-007`, `RG-CS-010`, `RG-CS-012`, `RG-CS-014`). Totals count distinct documents, **not** every repeated chapter citation.
- Source coverage checked against concrete figures and narrative; Chapter 7's outstanding Refactoring.Guru citations resolved. New signals were retained only with an independently diagnosable failure mode, evidence requirements, realistic remediation and explicit exceptions.
- **Structural audit:** fetched all 9 `CA` files and all 15 other signal files changed by PR #38. Checked ID-to-filename identity, `source` attribution, standard section completeness, structured `supportingPublications`, citation list indentation/placement, duplicate publication titles and positive author/source notes. All **24 signal documents passed those checks**. Review additionally checked targeted files in PR #30.
- **Semantic overlap review:** `CA-001` versus `CC-031` / `DE-011`; `CA-003` versus `CC-009` / `AR-018`; `CA-004` versus `CC-009`; `CA-005` versus `CA-006`; `CA-007` versus `AR-004`; and `CA-008` versus `AR-017` / `AR-018` were assessed by trigger condition, evidence and corrective action. Retain their distinctions; **one underlying issue should not generate duplicate findings**. All 9 new documents express these boundaries.
- **Limitations:** documentation-only structural/content checks are not a full repository CI run, nor a validation against arbitrary third-party production projects. Keep the stacked PR **Draft** until its actual GitHub checks and any review requirements are resolved.

## Next step

The numbered-book extraction and Appendix A are **complete**. There is no remaining chapter batch. Future work, if needed, is final PR validation, independent content review and integration sequencing of [PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31), PR #38 and cross-cited PR #30. No source-based reason to create a tenth `CA` signal was found in the final chapters.
