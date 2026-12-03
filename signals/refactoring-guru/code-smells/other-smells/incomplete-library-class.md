---
id: RG-CS-021
name: 'Incomplete Library Class'
summary: 'An otherwise useful library lacks required operations that consumers cannot add to its class directly.'
source: ai
categories: ['dependencies', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Incomplete Library Class'
      link: https://refactoring.guru/smells/incomplete-library-class
    - title: 'Refactoring.Guru — Introduce Foreign Method'
      link: https://refactoring.guru/introduce-foreign-method
    - title: 'Refactoring.Guru — Introduce Local Extension'
      link: https://refactoring.guru/introduce-local-extension
reporter: null
---

# Incomplete Library Class

## Problem

An external or read-only library provides most of a needed abstraction but lacks one or more relevant operations. Its users must compensate because they cannot safely edit the original class, or upstream does not offer the feature. Repeated ad hoc conversions, client-specific extensions or forks can follow. The missing capability is the key; this is not a claim that every library lacking a conceivable feature is defective.

## Consequences

The same workaround can be implemented inconsistently in several callers, so fixes and edge-case handling drift. Direct modification of vendor code creates upgrade conflicts; switching or forking libraries for a tiny missing operation can add avoidable maintenance and compatibility costs. A poorly chosen wrapper can itself become an unnecessary **Middle Man**.

## Detection

1. Identify the required operation and the precise library type it conceptually extends. Confirm the installed version, official methods and supported extension points before declaring a capability missing.
2. Inspect multiple call sites for repeated use of low-level library access or conversion logic. For example, several scheduling clients might independently compute the next business date from a third-party date type; verify that all clients need the same timezone, calendar and edge-case semantics.
3. Check whether the operation is application-specific, belongs in a domain service, or could be handled by a documented library API. The mere absence of a preferred convenience method is insufficient. Check upstream fixes and licensing or maintenance constraints before proposing a fork.

## Remediation

For **one or a few missing operations**, use **Introduce Foreign Method**: put a clearly named helper near the client, pass the library object explicitly and centralize behavior instead of patching the vendor class. If **several related methods** are needed across clients, use **Introduce Local Extension**, implemented as a wrapper/decorator or a subclass where the library permits it and substitutability holds. A wrapper can delegate supported methods and own extra behavior, but incurs forwarding and migration cost; subclassing can be brittle across upgrades or impossible for final/sealed types. Upstream contribution, updating the dependency or using a supported extension API may be preferable when available. Test boundary cases, library-version compatibility and the same inputs/outputs before and after refactoring.

## Exceptions

A single documented application-specific helper may be entirely adequate, and adding a wrapper for it would be overengineering. Library limitations can be intentionally part of a minimal public contract. Do not encourage unsafe monkey-patching, shadow classes or changing dependencies without evidence that the local workaround causes a concrete problem.
