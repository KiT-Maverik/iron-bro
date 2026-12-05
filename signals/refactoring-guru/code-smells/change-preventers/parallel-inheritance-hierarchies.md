---
id: RG-CS-011
name: 'Parallel Inheritance Hierarchies'
summary: 'Adding a subtype in one hierarchy repeatedly forces a corresponding subtype in another.'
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
    - title: 'Refactoring.Guru — Parallel Inheritance Hierarchies'
      link: https://refactoring.guru/smells/parallel-inheritance-hierarchies
    - title: 'Refactoring.Guru — Bridge'
      link: https://refactoring.guru/design-patterns/bridge
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — parallel subclass hierarchies'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Parallel Inheritance Hierarchies

## Problem

Two class trees mirror the same variation dimension, often because an early set of companion classes was extended by copying each hierarchy as new variants arrived. For instance, every new Document subclass requires a matching DocumentRenderer subclass solely because the renderer hierarchy encodes identical variants.

## Consequences

Each new variant requires synchronized class creation and mapping, creating opportunities for missing counterpart types and duplicated fields or methods. Hierarchy growth increases maintenance cost even when neither individual class is large.

## Detection

Compare subclasses and constructors across candidate hierarchies; trace two actual variant additions. Confirm that a subtype cannot be introduced in one hierarchy without a mechanical companion in another, rather than because two independent domains coincidentally have similar classifications. Inspect whether the second hierarchy contributes independent variation or merely repeats the first.

## Remediation

The source suggests first making an instance of one hierarchy refer to a corresponding instance in the other, then removing the redundant classification by **Move Method** and **Move Field**. Composition with a shared strategy or explicit registration can express genuine variation more directly. Verify polymorphic dispatch, initialization and mappings against existing variants; do not collapse distinct lifecycles or ownership domains by force.

Where two independent dimensions (for example platform and rendering style) cause subclasses to multiply across combinations, **Bridge** can separate abstraction and implementation so variants compose independently. Confirm both dimensions genuinely evolve independently and that a small composition or lookup table would not suffice; do not replace one mirrored hierarchy with two speculative ones.

## Exceptions

Parallel trees may serve genuinely different extension axes, generated protocol bindings or compatibility constraints. Refactoring.Guru explicitly recognizes that collapsing them can create a worse design; retain the relationship if proposed consolidation increases coupling or complexity.
