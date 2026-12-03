---
id: RG-RT-006
name: 'Fragmented Entity Identity'
summary: 'Multiple mutable copies of a single logical entity lack an intentional ownership strategy.'
source: ai
categories: ['architecture', 'types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Change Value to Reference'
      link: https://refactoring.guru/change-value-to-reference
reporter: null
---

# Fragmented Entity Identity

## Problem

Several independently mutable objects claim to represent the **same logical entity identity**, but the system lacks an explicit canonical owner, versioning or synchronization contract. For example, two components each hold a writable `Customer(id=42)` object and assume their updates will be visible to the other. Identical _values_ or intentionally separate snapshots do not establish an identity conflict.

## Consequences

Updates to one representation can leave another stale, creating conflicting decisions or overwriting newer state. Attempts to repair drift through ad hoc synchronization can cause ownership, concurrency and lifecycle bugs.

## Detection

Locate entity construction, caches and read/write paths keyed by the same domain identifier. Find two mutable representations that can exist simultaneously, then trace a realistic update to establish whether both are expected to reflect it. Check whether copies are immutable snapshots, event-sourced projections, client-side drafts or replicas with explicit consistency rules before treating duplication as accidental.

## Remediation

Apply **Change Value to Reference** where shared in-process identity is truly required: centralize ownership at an appropriate scope, share a stable reference or use a scoped identity map, and define mutation and disposal behavior. For persisted or distributed systems, prefer identifier-based access, version checks or explicit synchronization over a global mutable singleton. Test interleaved updates and stale reads.

## Exceptions

Immutable values, snapshots, transactional isolates, offline drafts, event-sourced projections and distributed replicas may deliberately diverge temporarily. Do not centralize distinct consistency domains simply because identifiers match.
