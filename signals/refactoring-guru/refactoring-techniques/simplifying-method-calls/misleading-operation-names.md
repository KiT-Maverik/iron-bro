---
id: RG-RT-017
name: 'Misleading Operation Names'
summary: 'An operation name misrepresents its effects, inputs or returned meaning, causing callers to form the wrong expectation.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — correct misleading routine names'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Rename Method'
      link: https://refactoring.guru/rename-method
reporter: null
---

# Misleading Operation Names

## Problem

A method's name communicates the wrong capability or hides a significant behavior. Examples include `getBalance()` that mutates an account, `validate()` that silently persists data, or `load()` that only returns an already cached value. This is about a material mismatch between naming and contract, not a subjective preference for one naming convention.

## Consequences

Callers may use the operation at the wrong point, miss error handling, misunderstand units or ownership, and unintentionally trigger duplicate side effects. Reviewers and agents may propagate a misleading convention.

## Detection

Compare the public name with the implementation, return type, observable side effects, API documentation and representative call sites. Ask how a reasonable caller would interpret the name without reading its body, then identify a concrete incorrect expectation the name induces. Review overloaded methods and similar operations for semantic consistency. Don't flag harmless abbreviations or familiar vocabulary when behavior is already clear.

## Remediation

Use **Rename Method** to state what the operation actually does, including domain meaning and meaningful effects. If the misleading name reflects mixed responsibilities, separate those first rather than only renaming. Update interfaces, overrides, call sites, documentation, serialization or dynamic dispatch references, and migration aliases where compatibility actually requires them. Test exported or reflective consumers before removing an old name.

## Exceptions

Established framework hooks, protocol-mandated names and externally published APIs may be immutable or require staged migration. An intentionally domain-specific name may be clearer to project maintainers than a generic verb.
