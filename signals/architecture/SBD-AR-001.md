---
id: SBD-AR-001
name: "Shared Domain Model Conflates Different Bounded-Context Semantics"
summary: "Components with materially different business meanings share one mutable domain contract, allowing changes for one context to violate another context's invariants."
source: ai
basis: literature-derived
categories: ["architecture", "reliability", "code-quality"]
supportingPublications:
  - title: "Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 3 §§3.3–3.4"
    link: "https://www.manning.com/books/secure-by-design"
reporter: null
---

# Shared Domain Model Conflates Different Bounded-Context Semantics

## Problem

Two independently evolving business contexts use the same entity, validation rules, or mutable shared value object despite assigning different meanings to its fields and invariants. A change that is valid for one context then becomes a hidden behavioral change in another. In *Secure by Design*, Shipping and Finance assign different meaning and calculations to an `Order` and its prices; forcing them into a single shared model causes a formerly valid Finance invariant to fail after a Shipping change.

This is a **semantic ownership mismatch**, not an objection to code reuse or shared types as such. It differs from multiple independently maintained sources of truth (AR-015): here a *single* shared representation incorrectly pretends that two distinct concepts are one.

## Consequences

- A context-local feature change silently alters financial totals, authorization rules, state transitions or other business integrity checks elsewhere.
- Unused or conflicting fields accumulate in a lowest-common-denominator model, obscuring who owns each rule.
- A single validation or serialization contract appears type-correct but cannot preserve both contexts' different semantics.

## Detection

1. Identify two actual bounded contexts and their business definitions, responsibilities and invariants; department or microservice names alone do not prove separate semantics.
2. Trace shared DTOs, domain entities, enums, schemas, constructors and shared library versioning across those contexts. Look for context-specific conditional branches, fields meaningful only to one consumer, or updates made for one workflow that affect another.
3. Trace one concrete field or operation end to end (for example, displayed price versus reserved/charged amount). Compare the semantics and invariants that each context requires, including transformations at the boundary.
4. Confirm a plausible or reproduced cross-context mismatch and that the shared model is its causal mechanism. A shared stable wire envelope or genuinely common value object does not qualify.
5. Before reporting, distinguish deliberate anti-corruption translation or versioned integration contracts from accidental sharing of one domain model. Do not flag duplication of a field name without divergent meaning.

## Remediation

Let each context own its domain terminology, constraints and operations. Translate between the models at an explicit integration boundary, testing key value and state semantics across the translation. Reuse common transport structures or immutable value objects only where their meaning and evolution contract are genuinely shared. Avoid an unnecessary microservice split merely to obtain separate domain models.

## Exceptions

A cohesive domain with consistent semantics can legitimately use one shared model, including across modules or services managed together. Public standardized identifiers, immutable primitives and consciously versioned contracts can be shared without conflating business rules. Deliberate synchronization among contexts is not itself a finding.
