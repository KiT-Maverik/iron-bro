# Refactoring.Guru design patterns → contextual code-review signals

## Purpose and evidence boundary

This document is an **editorial analysis**, not a list of forbidden patterns or verified incidents. The [Refactoring.Guru catalog](https://refactoring.guru/design-patterns/catalog) defines **22** design patterns: 5 creational, 7 structural, 10 behavioral. Its articles explain *positive pattern intent and applicability*; the signals below invert particular failure mechanisms through engineering reasoning. Their detection criteria are **not quoted or claimed as official Refactoring.Guru anti-patterns**.

For each pattern we inspect both **overuse/misapplication** and a **demonstrably missing architectural capability** that the pattern might address. A pattern's absence or presence is never itself sufficient to report a defect. An agent must establish actual code evidence, expected contract, consequences, alternatives and exceptions. The owner decides whether to change the implementation.

## Decision matrix — 22 of 22

"Misuse" identifies candidate problems from wrong or excessive use. "Missing capability" points to an *observable* design deficiency that **might** be addressed using the pattern or a simpler solution. A linked signal is a diagnostic association, not evidence that the named pattern is required. "—" means no independently actionable missing-pattern association; lack of the named pattern alone is never a finding.

| Group | Pattern and primary publication | Misuse: investigate signal | Missing capability: investigate signal | Key qualification |
| --- | --- | --- | --- | --- |
| Creational | [Factory Method](https://refactoring.guru/design-patterns/factory-method) | [AR-009](../signals/architecture/AR-009.md) | — | The GoF Factory Method uses subtype-specific construction; a simple factory function or constructor may suffice. Overloaded constructor defects (`RG-RT-020`) do not themselves imply a missing Factory Method. |
| Creational | [Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory) | [AR-009](../signals/architecture/AR-009.md), [RG-CS-018](../signals/refactoring-guru/code-smells/dispensables/speculative-generality.md) | [RG-DP-002](../signals/refactoring-guru/design-patterns/creational/inconsistent-related-product-families.md) | Check actual compatibility rules across product families. |
| Creational | [Builder](https://refactoring.guru/design-patterns/builder) | [AR-009](../signals/architecture/AR-009.md) | [RG-CS-004](../signals/refactoring-guru/code-smells/bloaters/long-parameter-list.md), [TY-006](../signals/types/TY-006.md) | Staged construction is helpful for real ordering or invariant constraints. |
| Creational | [Prototype](https://refactoring.guru/design-patterns/prototype) | [RG-DP-003](../signals/refactoring-guru/design-patterns/creational/unsafe-prototype-copy-semantics.md) | [RG-DP-003](../signals/refactoring-guru/design-patterns/creational/unsafe-prototype-copy-semantics.md) | Report wrong copy ownership or identity, not the absence of clone syntax. |
| Creational | [Singleton](https://refactoring.guru/design-patterns/singleton) | [RG-DP-001](../signals/refactoring-guru/design-patterns/creational/hidden-mutable-singleton-state.md) | — | Shared mutable scope leaks matter; the absence of a Singleton does not. |
| Structural | [Adapter](https://refactoring.guru/design-patterns/adapter) | [AR-016](../signals/architecture/AR-016.md) | [RG-DP-004](../signals/refactoring-guru/design-patterns/structural/external-contract-leakage.md) | Translate meaningful vendor contracts, not identity-only data. |
| Structural | [Bridge](https://refactoring.guru/design-patterns/bridge) | [AR-009](../signals/architecture/AR-009.md) | [RG-CS-011](../signals/refactoring-guru/code-smells/change-preventers/parallel-inheritance-hierarchies.md) | Consider only when independent variation axes multiply combinations. |
| Structural | [Composite](https://refactoring.guru/design-patterns/composite) | [AR-009](../signals/architecture/AR-009.md), [RG-CS-017](../signals/refactoring-guru/code-smells/dispensables/lazy-class.md) | [RG-DP-005](../signals/refactoring-guru/design-patterns/structural/inconsistent-composite-tree-semantics.md) | Tree operations must actually share a truthful contract. |
| Structural | [Decorator](https://refactoring.guru/design-patterns/decorator) | [RG-CS-023](../signals/refactoring-guru/code-smells/couplers/middle-man.md) | [RG-CS-014](../signals/refactoring-guru/code-smells/dispensables/duplicate-code.md) | Decorators must add real behavior and have clear ordering. |
| Structural | [Facade](https://refactoring.guru/design-patterns/facade) | [RG-CS-023](../signals/refactoring-guru/code-smells/couplers/middle-man.md) | [RG-CS-020](../signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md) | Value lies in a stable subsystem boundary, not fewer direct calls. |
| Structural | [Flyweight](https://refactoring.guru/design-patterns/flyweight) | [RG-DP-006](../signals/refactoring-guru/design-patterns/structural/mutable-flyweight-context-contamination.md) | — | No automatic signal for lack of pooling; measure resource pressure. |
| Structural | [Proxy](https://refactoring.guru/design-patterns/proxy) | [RG-CS-023](../signals/refactoring-guru/code-smells/couplers/middle-man.md) | — | Proxy can manage access, caching or lifecycle; missing trusted backend authorization (`SE-001`) is a security defect, not evidence that a Proxy class is missing. |
| Behavioral | [Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility) | [RG-DP-007](../signals/refactoring-guru/design-patterns/behavioral/unowned-handler-chain-outcomes.md) | [RG-CS-014](../signals/refactoring-guru/code-smells/dispensables/duplicate-code.md), [RG-DP-007](../signals/refactoring-guru/design-patterns/behavioral/unowned-handler-chain-outcomes.md) | Define handler order, forwarding, completion, and no-match behavior. |
| Behavioral | [Command](https://refactoring.guru/design-patterns/command) | [AR-009](../signals/architecture/AR-009.md), [RG-CS-018](../signals/refactoring-guru/code-smells/dispensables/speculative-generality.md) | — | Do not require Command without real queue, undo, retry or audit needs. |
| Behavioral | [Iterator](https://refactoring.guru/design-patterns/iterator) | [AR-009](../signals/architecture/AR-009.md) | [RG-CS-020](../signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md) | Hide collection representation only if clients depend on internals. |
| Behavioral | [Mediator](https://refactoring.guru/design-patterns/mediator) | [RG-CS-002](../signals/refactoring-guru/code-smells/bloaters/large-class.md) | [RG-CS-020](../signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md) | Reduce real peer coupling without building a god coordinator. |
| Behavioral | [Memento](https://refactoring.guru/design-patterns/memento) | [RG-DP-008](../signals/refactoring-guru/design-patterns/behavioral/incomplete-restoration-snapshots.md) | [RG-DP-008](../signals/refactoring-guru/design-patterns/behavioral/incomplete-restoration-snapshots.md) | Report undo/restore fidelity gaps, not missing Memento classes. |
| Behavioral | [Observer](https://refactoring.guru/design-patterns/observer) | [RG-DP-009](../signals/refactoring-guru/design-patterns/behavioral/implicit-event-driven-coupling.md), [RG-DP-010](../signals/refactoring-guru/design-patterns/behavioral/unmanaged-observer-lifecycle.md) | [AR-015](../signals/architecture/AR-015.md) | Notifications can propagate state from a canonical owner; they do not establish ownership or repair UI-embedded business logic (`FE-004`). Avoid hidden required event work and unmanaged subscribers. |
| Behavioral | [State](https://refactoring.guru/design-patterns/state) | [AR-009](../signals/architecture/AR-009.md) | [RG-CS-008](../signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md), [TY-006](../signals/types/TY-006.md) | Require real transition/behavior variability; unions often suffice. |
| Behavioral | [Strategy](https://refactoring.guru/design-patterns/strategy) | [AR-009](../signals/architecture/AR-009.md) | [RG-CS-008](../signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md) | Real interchangeable algorithms justify abstraction, not one class per case. |
| Behavioral | [Template Method](https://refactoring.guru/design-patterns/template-method) | [RG-CS-007](../signals/refactoring-guru/code-smells/object-orientation-abusers/refused-bequest.md) | [RG-CS-014](../signals/refactoring-guru/code-smells/dispensables/duplicate-code.md) | Subclasses must support the shared workflow and hooks. |
| Behavioral | [Visitor](https://refactoring.guru/design-patterns/visitor) | [AR-009](../signals/architecture/AR-009.md), [RG-CS-018](../signals/refactoring-guru/code-smells/dispensables/speculative-generality.md) | [RG-CS-008](../signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md) | Stable element types and evolving operations only; matches can be simpler. |

## Independent new findings (10)

- Creational: RG-DP-001 (singleton mutable-state leakage); RG-DP-002 (inconsistent product families); RG-DP-003 (unsafe copy/clone semantics).
- Structural: RG-DP-004 (vendor contract leakage); RG-DP-005 (inconsistent tree semantics); RG-DP-006 (shared flyweight state contamination).
- Behavioral: RG-DP-007 (lost/duplicated handler outcomes); RG-DP-008 (incomplete restoration); RG-DP-009 (hidden business dependency on events); RG-DP-010 (observer subscription lifecycle leaks).

Each new entry contains independent Problem, Consequences, Detection, Remediation and Exceptions, and explicitly distinguishes a true defect from a valid usage pattern.

## Reviewer decision rules

1. **Report root causes, not names of patterns.** If a repeated variant switch is already reported under RG-CS-008, do not also report that it lacks State, Strategy or Visitor. If copies break ownership, prefer RG-DP-003 over an overlapping generic invalid-state finding.
2. **Do not force class-based patterns.** A typed union, small pure factory, ordinary function, table-driven dispatcher or a single well-scoped module often solves the problem more simply.
3. **Keep observer failure modes separate.** RG-DP-009 is hidden mandatory *business work* in event delivery; RG-DP-010 is subscription lifetime management. One unhandled event is not proof of both. A documented pending result with reliable eventual completion is not evidence of synchronous-contract failure.
4. **Protect genuine boundaries.** A thin Facade, Proxy, Adapter or Decorator may isolate compatibility, authorization, lifecycle, observability or cross-cutting policy. Delegation percentage is not evidence of uselessness.
5. **Be precise about missing patterns.** Command, Singleton, Flyweight, Proxy and Factory Method do not deserve a missing-pattern signal merely because no corresponding named class exists. Establish actual requirements or regressions first; authorization and constructor safety have remedies that do not require a Proxy or GoF Factory Method.
6. **Preserve source provenance.** Refactoring.Guru's page supports the pattern's intended mechanics. The inferred negative signal is an editorial heuristic, not a claim that Refactoring.Guru published an equivalent Code Smell.

## Review checklist

- [x] All **22** official patterns mapped in **both directions** with explicit no-signal decisions when appropriate.
- [x] **10** new semantically scoped RG-DP IDs, preserving existing IDs and source attribution.
- [x] Reused Code Smells where their issue mechanism already covers the pattern.
- [x] Independently reviewed all 10 new and 15 modified signals for evidence gates, exceptions and overlap; refined all 10 RG-DP documents and six legacy documents.
- [x] Verified design-pattern links against the 22 official Refactoring.Guru articles, and removed misleading missing-pattern associations for Factory Method and Proxy.
- [ ] Execute repository CI, formatting and schema checks in an executable checkout before merge; connector-based metadata checks are not equivalent.
- [ ] Synchronize this stacked branch with the newer parent PR #30 commits before retargeting, preserving the revised FE-004 content.
