---
id: RG-CS-012
name: 'Shotgun Surgery'
summary: 'One policy change requires coordinated small edits in many otherwise independent classes or modules.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — coordinated changes across classes'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Shotgun Surgery'
      link: https://refactoring.guru/smells/shotgun-surgery
    - title: 'Clean Architecture (Robert C. Martin), Chapter 27 — The Kitty Problem; Component-Based Services (supplied PDF pp. 187–191, Figures 27.1–27.4)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapters 2 and 5, Sections 2.2–2.3 and 5.2 — change amplification through knowledge leakage'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Shotgun Surgery

## Problem

A single responsibility or business rule is scattered across owners, sometimes after overly aggressive splitting of a once-cohesive class. A discount-rule change that requires hand-editing validation, calculations and responses across many modules is more indicative than one deployment that legitimately updates several independent interfaces. This is the inverse of **Divergent Change**.

## Consequences

A required edit can be overlooked, causing inconsistent decisions across execution paths. Regression tests and reviews become diffuse, and a small policy change demands understanding many unrelated modules.

## Detection

Select one concrete rule or representative change and follow its implementation through callers, branches and commits. Confirm that multiple edits encode the _same fact or policy_ rather than independent integration obligations. Check whether a canonical owner or generated source already exists. If the real defect is several manual copies of one contract, also consider **AR-015**, but report the root cause once.

**Service-spanning change check (Chapter 27):** trace a real feature such as adding kitten delivery across existing stages—supplier search, eligibility, selection, dispatch and UI. If each service must implement the **same new business variation** or interpret a shared changed field, identify where the change policy lacks a coherent owner. Distinguish necessary, independently meaningful integration changes from one scattered rule; deploying multiple services is not itself shotgun surgery.

## Remediation

Move related behavior via **Move Method** and shared state via **Move Field** to the most appropriate owner, or extract a new focused owner when none exists. If former classes become empty delegates, **Inline Class** may remove them. A canonical contract plus generated derivatives may be better for repeated representations. Establish representative before/after behavior and test all affected call paths.

Where an actual business variation repeatedly cuts across service functions, consider a cohesive extension component, explicit strategy/contract, or canonical decision owner that can be integrated by the affected services. Do not collapse all services into one deployment merely to avoid a coordinated feature launch.

## Exceptions

Security reviews, public API migrations and independent deployment boundaries can legitimately require coordinated changes. Centralizing every edit may create unwanted coupling or a single oversized module.

**Clean Architecture source note (Chapter 27):** Robert C. Martin, _Clean Architecture_, Chapter 27 (supplied PDF pp. 187–191; Figures 27.1–27.4), uses Taxi/Kittens to illustrate how a cross-cutting feature forces changes across functionally divided services. The source proposes extension components within services; that is evidence for RG-CS-012 **only when the same decision is scattered**, not when independent steps legitimately change together for a feature.
