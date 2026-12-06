---
id: CCOMP-011
name: 'Reference Identity Compared Where Value Equality Is Required'
summary: 'A production comparison uses object identity or an incompatible equality operation even though the domain contract requires equivalence of logical values.'
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['java', 'javascript', 'typescript', 'csharp']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 19, §19.1, p. 443 — Java reference identity versus equals-based value comparison'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Reference Identity Compared Where Value Equality Is Required

## Problem

Production code compares values through an equality operation that answers **object identity** rather than the **logical equality** promised by a domain or API contract. For example, two separately allocated Java strings containing the same sequence of characters may compare unequal using `==`; a cache, deduplication routine or business rule may wrongly treat them as different. In JavaScript/TypeScript, comparing separately constructed arrays or objects by `===` also checks reference identity rather than structural equivalence.

The defect is a mismatch between the intended equivalence relation and the implementation's actual semantics—not an automatic requirement for deep equality on every object.

## Consequences

- Equivalent identifiers, names, configuration values or domain objects take different branches depending on allocation or caching history.
- Valid records are duplicated or searches incorrectly report misses.
- Tests using interned strings, reused fixtures or singletons may accidentally pass while production creates distinct instances.
- A custom or default equality method may omit or include fields that conflict with the domain's identity semantics.

## Detection

1. Find equality comparisons in production selection, lookup, deduplication, validation and branching logic. Determine whether the relevant contract asks for referential identity, value equality, structural equivalence, canonical identifiers or a domain-specific comparator.
2. Inspect the language's actual operator behavior and the types involved, including overloaded equality, null semantics and default `equals`/hash implementations. Do not assume that `==` or `===` means the same thing across languages.
3. Construct or reason about **two distinct instances containing the same domain-relevant value**; confirm whether the code must consider them equal but the current comparison does not.
4. Check both the equality and hashing/keying contract when used in sets/maps; verify canonicalization only where the domain requires it.
5. Distinguish from **TE-036**, which concerns underpowered equality in **test oracles**; **API-027**, which concerns Unicode-equivalent resource identity; and **CCOMP-004**, which concerns numerical approximation rather than object identity.

## Remediation

Use a verified value comparator, appropriate `equals`/`hashCode` implementation, stable canonical identifier or explicit domain-specific equivalence function. In Java, compare value-bearing references with the correct value operation and check null handling; in JavaScript/TypeScript, avoid assuming `===` performs structural object equality. Test distinct allocations that should be equivalent and distinct values that should not compare equal.

## Exceptions

Referential equality is often exactly what the contract requires for object identity, graph node ownership, caches, DOM nodes, tokens, and unique in-memory entities. Default reference equality may also be intentional for mutable objects lacking a stable value relation. Structural equality is not automatically correct for cycles, prototype-sensitive objects or values with intentionally excluded fields.
