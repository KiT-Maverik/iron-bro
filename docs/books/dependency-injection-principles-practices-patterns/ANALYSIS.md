# Dependency Injection: Principles, Practices, and Patterns — Iron Bro source audit

## Bibliography and workflow

- **Publication:** Steven van Deursen and Mark Seemann, *Dependency Injection: Principles, Practices, and Patterns* (Manning, 2019), ISBN 9781617294730.
- **Primary source:** user-provided complete publisher PDF (562 PDF pages). Printed page numbers are used below.
- **Publisher:** https://www.manning.com/books/dependency-injection-principles-practices-patterns
- **Repository baseline:** `master` (the active Iron Bro source tree; default `main` contains an older, structurally different catalog).
- **Method:** sequential five-chapter batches; diagnose recurring code/repository-visible problems, then inspect catalog overlap. Record exact book sections in canonical `supportingPublications`. Avoid treating DI-container usage, interface-per-class design, or author-specific C# practices as universal requirements.
- **Review state:** in progress; draft PR. Do not merge without explicit approval.

## Complete chapter coverage

| Chapter | Printed pages | Batch | Status |
| --- | --- | --- | --- |
| 1. The basics of Dependency Injection: What, why, and how | 3–33 | 1 | Analyzed — batch 1 |
| 2. Writing tightly coupled code | 34–51 | 1 | Analyzed — batch 1 |
| 3. Writing loosely coupled code | 52–80 | 1 | Analyzed — batch 1 |
| 4. DI patterns | 83–123 | 1 | Analyzed — batch 1 |
| 5. DI anti-patterns | 124–162 | 1 | Analyzed — batch 1 |
| 6. Code smells | 163–208 | 2 | Not started |
| 7. Application composition | 211–235 | 2 | Not started |
| 8. Object lifetime | 236–280 | 2 | Not started |
| 9. Interception | 281–300 | 2 | Not started |
| 10. Aspect-Oriented Programming by design | 301–340 | 2 | Not started |
| 11. Tool-based Aspect-Oriented Programming | 341–356 | 3 | Not started |
| 12. DI Container introduction | 359–392 | 3 | Not started |
| 13. The Autofac DI Container | 393–426 | 3 | Not started |
| 14. The Simple Injector DI Container | 427–465 | 3 | Not started |
| 15. The Microsoft.Extensions.DependencyInjection DI Container | 466–498 | 3 | Not started |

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

- **Existing [CC-035](../../../signals/clean-code/CC-035.md):** §4.1 explains the *Composition Root* as one logical ownership boundary for object graph assembly. Valid roots may contain helper modules and framework factories; they need not be one literal method.
- **Existing [CC-018](../../../signals/clean-code/CC-018.md):** §4.4 shows a required property-injected collaborator that can be absent before first use, or replaced at an invalid point in the object's lifetime. Detect missing guards/defaults and reachable invalid usage; do not ban legitimate optional or library-specific property injection.
- **Existing [AR-009](../../../signals/architecture/AR-009.md):** §4.5 helps avoid factory/interface/per-class abstractions without a real volatility or extension boundary.
- **Rejected:** "constructor injection is mandatory everywhere", "method injection is always wrong", "property injection is universally bad", and "every library needs a composition root". The authors explicitly discuss contextual alternative patterns and only startup applications have composition roots.
- **No new signal:** pattern descriptions supply concrete tests and remedies for cataloged risks.

### Chapter 5 — DI anti-patterns (pp. 124–162)

- **Existing [CC-035](../../../signals/clean-code/CC-035.md), enriched:** §5.1's *Control Freak* covers direct construction of volatile dependencies, static factories choosing implementation types and test-only constructor overloads with production defaults. New signal creation would duplicate the catalog's root cause.
- **New [DI-001](../../../signals/dependencies/DI-001.md) — Runtime Service Location Hides Required Dependencies:** §5.2 describes an unbounded registry used **inside consuming components**, hiding required collaborators and shifting API breakage/registration errors to runtime. It is distinct from concrete construction and from legal resolution at an application entry point.
- **Existing [CC-048](../../../signals/clean-code/CC-048.md), enriched:** §5.3's *Ambient Context* includes replaceable static time/logger providers and context scope. Diagnose unscoped shared provider changes only with credible inter-consumer impact; a fixed, safe logger alone is not a finding.
- **New [DI-002](../../../signals/dependencies/DI-002.md) — Pluggable Implementations Forced into Uniform Construction Signatures:** §5.4's *Constrained Construction* requires all implementations to match a reflection/plugin-loader constructor convention, hiding genuine dependencies and hindering shared lifetimes. Different from a documented plugin bootstrap API and from DI-001.
- **Existing [CA-003](../../../signals/clean-architecture/CA-003.md), attribution only:** §5.1.2's static factory example introduces a package-level domain/data-access import cycle, already fully diagnosed by CA-003. Added the precise source; no duplicate signal or unnecessary body changes.
- **Existing [CC-018](../../../signals/clean-code/CC-018.md):** §5.2's registration-before-use is another concrete case of a hidden temporal precondition; DI-001 is preferred where the locator is the primary root cause.
- **Rejected:** static keyword as a universal smell; ban on logger access; banning all simple constructors, factories, provider lookups or plugin loaders; duplicating Control Freak as a book-specific signal; separate "Service Locator in tests" signal where there is only one runtime service-location root cause.

### Semantic overlap and single-finding rules

| Source issue | Canonical signal | Suppress duplicate when |
| --- | --- | --- |
| Consumer constructs and chooses volatile services | CC-035 | A static factory or overloaded constructor merely disguises the same construction decision |
| Consumer resolves undeclared dependencies from a generic registry | DI-001 | Same call also fits CC-035's general detection; report the specific hidden requirement |
| Unscoped writable static time/logger provider | CC-048 | Same code also displays CC-018 temporal coupling or ambient-access syntax |
| Loader forces uniform constructors on divergent plugins | DI-002 | Downstream workaround also introduces a hidden locator; investigate original constraint first |
| Domain policy imports ORM/UI implementation | CC-054 | CA-004 is a consequence of the same edge rather than an independently demonstrated stable-component release problem |
| Genuine package-level import cycle from a static factory | CA-003 | The exact same cycle is described as a Control Freak consequence with no separate construction defect |
| Required setter-based service can be absent or replaced during use | CC-018 | The only evidence is optional injection with a safe local default |
| Unnecessary interface for a stable value object | AR-009 | There is no real extra maintenance/abstraction cost beyond the existence of an interface |

### Verification and open questions

- Verified canonical ID, header structure, categories and source fields against the repository's `signals/KNOWLEDGE-CONTRACT.md` and `shared/db/src/constants/signal.constraints.ts`.
- Book attribution in each new or enriched signal uses the same Manning URL and printed chapter/page references.
- No signal is a reported defect in the Iron Bro implementation; the work is a literature-derived review catalog.
- Remaining scope: chapters 6–15 in two batches. Chapter 6 may add more specific constructor-overinjection, abstract-factory and dependency-cycle diagnoses; chapter 8 may contain lifetime mismatch signals. Do not pre-create these before examining their actual content.
- Workspace build/CI execution and cross-branch merge-conflict checks are separate from this editorial review; no local/npm CI success is claimed.

