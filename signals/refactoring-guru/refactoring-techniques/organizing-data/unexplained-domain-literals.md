---
id: RG-RT-010
name: 'Unexplained Domain Literals'
summary: 'An unexplained literal hides a policy, unit or threshold that should have a clear name.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, introductory routine case, p. 163; Ch. 10, §10.6, pp. 252–254; Ch. 12, §§12.1 and 12.7 (pp. 292–293, 307–310); Ch. 24 §24.3 pp. 571–572 — replacing meaningful magic numbers'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Replace Magic Number with Symbolic Constant'
      link: https://refactoring.guru/replace-magic-number-with-symbolic-constant
reporter: null
---

# Unexplained Domain Literals

## Problem

A literal number or string embeds a domain policy, unit, format or threshold without a meaningful name or explanation. For example, `if (retryCount > 7)` hides whether `7` is a contractual retry cap or an arbitrary choice. **A single consequential literal can be a problem; repetition is additional evidence, not a prerequisite.**

## Consequences

Reviewers cannot tell whether a number represents a business limit, unit, timeout or arbitrary choice. Policy changes may miss other uses or unintentionally modify unrelated occurrences with the same literal value.

## Detection

Inspect literals in conditions, calculations and configuration across the change or call path. Ask whether the literal has an obvious mathematical/protocol meaning or encodes a policy likely to change, needs a unit, or must agree across consumers. Check whether an existing canonical constant, schema or named type already captures the meaning. Do not flag every numeric token or every nonrepeated string.

## Remediation

Use **Replace Magic Number with Symbolic Constant** where the name conveys policy and ownership. Define a single appropriately scoped constant (or configuration setting for an actual deployment choice), specify units where ambiguous, and update only semantically identical uses. Cover policy boundaries with tests; keep protocol values synchronized with their external specification.

## Exceptions

`0`, `1`, obvious arithmetic, simple local table indexes and self-evident standard/protocol literals are often clearer inline. Avoid global constant registries or extracting a constant solely to satisfy a style rule.
