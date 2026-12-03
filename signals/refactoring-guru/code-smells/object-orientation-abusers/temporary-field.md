---
id: RG-CS-009
name: 'Temporary Field'
summary: 'Object fields hold algorithm-specific values only during certain phases, with ambiguous validity outside them.'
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
    - title: 'Refactoring.Guru — Temporary Field'
      link: https://refactoring.guru/smells/temporary-field
reporter: null
---

# Temporary Field

## Problem

Fields are added to avoid passing several temporaries through a complicated algorithm, but they are initialized only during an occasional operation and otherwise remain empty or stale. That makes algorithm working state look like persistent object state, without an explicit validity boundary.

## Consequences

Other methods may read a field before initialization or after a previous run; reentrancy and concurrent execution can mix data from different operations. Even without a bug, readers must infer when the object's partial state is meaningful.

## Detection

For each suspect field, trace writes, reads and resets across the object lifecycle. Identify whether it is used only in one algorithm, whether callers can invoke operations out of order and whether concurrent calls reuse the same instance. Confirm that the field is _not_ an intentional cache, documented optional property or well-modeled state machine. For example, storing a request's interim discount on a singleton service is riskier than keeping it in a per-request calculation context.

## Remediation

Keep transient values local when feasible. **Extract Class** or **Replace Method with Method Object** can group tightly related working fields with their algorithm into a short-lived object. A valid null-specific behavior may warrant **Introduce Null Object**, but a null object must not conceal an invalid lifecycle. Preserve exception paths and test repeated, concurrent and out-of-order calls.

## Exceptions

Explicit stateful protocols, optional values with checked lifecycle guarantees, and caches with clear invalidation semantics may require fields that are absent some of the time. An extra object is unnecessary for a few unproblematic local values.
