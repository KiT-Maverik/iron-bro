---
id: RG-CS-019
name: 'Feature Envy'
summary: "An operation relies on another object's domain data more than its own, suggesting misplaced behavior."
source: ai
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — code uses another class's features"
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Feature Envy'
      link: https://refactoring.guru/smells/feature-envy
    - title: 'Refactoring.Guru — Move Method'
      link: https://refactoring.guru/move-method
    - title: 'Clean Code (2nd ed.), Chapter 13 — Clean Classes: Moving isLate and calculateLateFine toward their domain owner, pp. 275–284'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
---

# Feature Envy

## Problem

A method repeatedly reads another object's fields, extracts several values, and performs rules that naturally change with that object's data. This can happen when data was moved to a new class but operations were left in the old one, or when a convenient service accumulates policy about an entity it does not own. The issue is _misplaced responsibility_: using another object does not itself constitute envy.

## Consequences

When the other class changes its representation or invariants, the envious method and other clients must change with it. Repeated client-side calculations can diverge from the data owner's rules; tests of that rule depend on an unrelated service and its setup.

## Detection

Chapter 13 traces the library HoldingService's `isLate` predicate: it asks a Holding for several dates to decide a rule that may change with Holding policy, so moving the predicate to Holding makes the ownership clear. The later late-fine example reveals a further reason to move calculation toward MaterialType and its Strategy. Identify the **changing domain rule** and true owner, not merely a method making several property accesses; cross-domain orchestration or external reporting can remain valid.

1. Select a suspect method and identify the objects whose data and methods it accesses. Does most substantive work derive from another object's state rather than the method owner's responsibilities? Compare fields read, transformations performed and actual reasons for change; raw access counts are only clues.
2. Trace callers and the likely change owner. For example, if `InvoiceExporter` calculates an invoice's overdue status from invoice dates and terms, check whether the invoice domain owns that rule and whether other clients recompute it. If the exporter merely formats already-computed status, it may be correctly placed.
3. Verify that moving the operation would reduce dependencies without importing exporter-specific formatting, I/O or unrelated collaborators into the domain object. A functional core that deliberately operates on immutable records is also a counterexample.

## Remediation

Use **Move Method** when the whole operation belongs with the data owner; preserve an old forwarding method only if compatibility needs it. If just one portion is envious, **Extract Method** that portion first and move only that domain operation. Where a method draws on several objects, split distinct responsibilities and move each to an appropriate owner, or retain the cross-object coordination in an application service. Compare API behavior, exception propagation and side-effect order with focused tests before and after moving logic. Do not move serialization, reporting or external integration behavior into an entity merely because it reads entity fields.

## Exceptions

**Strategy** and **Visitor**, external reporting, query projections and functional transformations intentionally separate operations from data. An operation is not misplaced if its lifecycle and change driver belong to the caller or to cross-domain orchestration rather than to one data object. If the same defect is best explained as **Data Class** (RG-CS-015), report the concrete misplaced operation once instead of duplicating findings.
