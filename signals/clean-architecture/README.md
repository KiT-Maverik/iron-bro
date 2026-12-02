# Clean Architecture — source review and signal extraction

**Book:** Robert C. Martin, *Clean Architecture: A Craftsman's Guide to Software Structure and Design*, Pearson / Prentice Hall, ISBN 978-0-13-449416-6. [Official publisher catalog](https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166).

**Scope:** source-based, chapter-by-chapter extraction of actionable code-review signals, building on [Clean Code PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31) and the existing Iron Bro catalog.

## Editorial protocol

1. Inspect the book's **actual chapter** and concrete examples before deciding. Record every chapter, including chapters that yield no independent signals.
2. Compare the proposed review condition (not merely its label) to all existing signals, including records on other open PRs. **Reuse and enrich first; never create a second ID for the same actionable defect.**
3. If an existing signal already covers it, preserve its identity and earlier attribution, append a precise **Clean Architecture** entry to `supportingPublications`, and strengthen detection/remediation/false-positive guidance **only when** the chapter adds specific evidence. Where useful, append a short `Clean Architecture source note` identifying the book and printed page.
4. Create `CA-...` records only for genuinely independent, testable failure modes. Each new document must have a bottom-of-document `## Source note` explicitly attributing **Clean Architecture — Robert C. Martin**, with chapter/printed page and a distinction between the author's claim and our editorial inference.
5. The book expresses architectural opinions. Do not convert preferences, hypothetical future flexibility, project-level outcome metrics, or rhetorical examples into automatic code defects. Document exceptions and the evidence needed before recommending a fix.
6. Cite the publisher's book page for bibliographic provenance; add chapter and verifiable page references to the supplied PDF; do not claim printed-edition pagination when it cannot be verified. Do not upload the book text or reproduce long passages.

## Sequential chapter ledger

| Chapter | Title | Status | Outcome |
| --- | --- | --- | --- |
| 1 | What Is Design and Architecture? | **Reviewed** | 0 new, 0 enriched; architectural goals and change-cost outcomes are not independent code-local diagnoses |
| 2 | A Tale of Two Values | **Reviewed** | 0 new, 0 enriched; behavior versus changeability is a prioritization argument, not a separately detectable defect |
| 3 | Paradigm Overview | **Reviewed** | 0 new, 0 enriched; explanation of paradigms is not an independently actionable defect |
| 4 | Structured Programming | **Reviewed** | 0 new; enriched **AR-005** with functional decomposition / testability source |
| 5 | Object-Oriented Programming | **Reviewed** | 0 new; enriched **CC-009** with plugin-style dependency inversion source |
| 6 | Functional Programming | **Reviewed** | 0 new; enriched **CC-016** with confined mutability / atomicity source |
| 7 | SRP: The Single Responsibility Principle | **Reviewed** | 0 new; enriched **AR-005** with actor-based change drivers, accidental cross-policy sharing and merge-risk evidence |
| 8 | OCP: The Open-Closed Principle | **Reviewed** | 0 new; **AR-005**, **CC-009**, **CC-028** enriched with Chapter 8 supporting publications and diagnostic examples |
| 9 | LSP: The Liskov Substitution Principle | **Reviewed** | 0 new; **RG-CS-007** and **RG-CS-006** enriched directly in their owning open PR #30, each with a Clean Architecture supporting publication |
| 10–11 | Remaining SOLID principles | Pending | Inspect separately |
| 12–14 | Component principles | Pending | Inspect separately |
| 15–29 | Architecture | Pending | Inspect separately |
| 30–34 | Details and case studies | Pending | Inspect separately |
| Appendix A | Architecture Archaeology | Pending | Inspect after the numbered chapters |

### Chapter 1 — What Is Design and Architecture? (supplied PDF pp. 25–32)

**Main argument:** software architecture and lower-level design together determine how expensive continued development becomes. The anonymous case study illustrates how delivery effort can grow as the system accumulates structural problems. The author also warns that deferring cleanup and expecting a complete rewrite to solve everything can be misleading.

**Reviewed candidates:**

- **Change cost increases across releases.** A useful project diagnostic only when supported by change history, but *not* its own identifiable root-cause code defect. Inspect concrete architectural mechanisms in later chapters rather than issuing a generic 'architecture is bad' signal.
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
- **RG-CS-014 — Duplicate Code** (open PR #30) already distinguishes a genuinely shared rule from superficially similar policies that ought not be unified. This book offers an additional *counterexample to indiscriminate DRY*, not a reason to create a second duplicate-code signal. Add its citation after integration if a precise source note is warranted.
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

## Next chapter

Chapter 10 — *ISP: The Interface Segregation Principle* (supplied PDF pp. 80–82). Compare dependency on unused capabilities and transitive framework/database baggage against existing architectural, dependency and type-contract signals before creating any new signal.
