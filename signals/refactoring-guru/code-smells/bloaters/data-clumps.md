---
id: RG-CS-005
name: 'Data Clumps'
summary: 'A cohesive group of fields or parameters repeatedly appears together without an explicit shared concept.'
source: ai
categories: ['types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 13, §13.1, pp. 319–323 — semantically related data traveling together; Ch. 24 §24.2 p. 566 — repeated related data items'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Data Clumps'
      link: https://refactoring.guru/smells/data-clumps
    - title: 'Refactoring.Guru — Introduce Parameter Object'
      link: https://refactoring.guru/introduce-parameter-object
    - title: 'Refactoring.Guru — Preserve Whole Object'
      link: https://refactoring.guru/preserve-whole-object
reporter: null
---

# Data Clumps

## Problem

Related values such as a date range, address or database connection coordinates recur in class fields and method signatures because their common meaning was never modeled. Copied signatures and incremental changes leave several sites coordinating the same group.

## Consequences

Adding a shared attribute (such as timezone for a date interval) requires synchronized edits; clients can combine mismatched fields, and logic for the group is duplicated or difficult to locate.

## Detection

Compare multiple declarations and calls for a repeated **semantic** group, not merely matching field names. Use Refactoring.Guru's cohesion probe: conceptually remove one member and ask whether the remaining values still represent the same concept; if not, they likely belong together. Check whether operations or validation travel with the group. Distinct start/end pairs for unrelated purposes are not necessarily a clump. Unlike **Long Parameter List** (RG-CS-004), this smell requires a recurring _cohesive group_; an awkward signature alone is not evidence of a data clump.

## Remediation

Use **Extract Class** when the repeated group lives among class fields; **Introduce Parameter Object** when it appears in parameters; **Preserve Whole Object** when the owning object is already the right dependency. Consider moving operations on the data to the extracted object. Prefer a small value object over a new architecture layer, and test validation, equality and serialization. Beware that passing an entire owner may introduce coupling.

A **parameter object** should own a meaningful repeated value group and its validation, not just serve as a bag of unrelated options. **Preserve Whole Object** instead when needed values already come from one appropriate owner; avoid importing an entire service or large mutable aggregate if doing so widens coupling.

## Exceptions

Keep similar-looking but independently evolving fields separate. An explicit small parameter list may be clearer than passing a large object just to save a few arguments.
