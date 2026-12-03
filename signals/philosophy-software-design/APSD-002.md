---
id: APSD-002
name: 'Temporal Decomposition Duplicates Shared Knowledge'
summary: 'Modules are split by execution phase even though multiple phases must interpret the same underlying design decision or data format.'
source: ai
basis: literature-derived
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Ch. 5, Sections 5.2-5.5'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Temporal Decomposition Duplicates Shared Knowledge

## Problem

Responsibility boundaries are chosen to mirror when work occurs (read, parse, process, write) rather than which design knowledge each component owns. Separate phases independently encode the same format, protocol rule, invariant or policy; changing that knowledge then requires coordinated edits across the phases.

## Consequences

- Readers and writers, or other execution stages, silently drift in their understanding of a shared format or policy.
- Callers may need to orchestrate several dependent methods in a particular order and manage intermediate representations.
- A supposedly local change requires cross-module edits and may leave an inconsistent partial implementation.

## Detection

1. Find modules named for sequential stages in a workflow. Trace the **specific knowledge** each needs, not just its call order.
2. Confirm shared independently maintained interpretations: for example, a request reader must parse a length header to know how many bytes to read, while a separate parser also implements the same header rule.
3. Examine whether changing a protocol or domain rule would require multiple coordinated modifications, and whether an appropriate owner could encapsulate it once.
4. Check whether the stages instead own genuinely independent policies and use explicit stable contracts. A pipeline is not inherently an anti-pattern.

This is a specific **boundary-selection cause** of information leakage. AR-015 covers independently maintained sources of one fact generally; report only one issue for one root cause. RG-CS-012 addresses the resulting shotgun-surgery symptom rather than requiring a phase-based decomposition.

## Remediation

Group the parsing/serialization or other shared rule under one cohesive owner; move common policy behind a coherent operation or canonical codec. Separate true stages that have independent knowledge through stable contracts. Preserve streaming, resource constraints, error handling and testability when changing phase boundaries; do not simply concatenate all stages into one large class.

## Exceptions

A staged compiler, event-processing pipeline, streaming system or distributed workflow can legitimately have separate phases when boundaries reflect distinct abstractions or ownership. Independent read/write implementations may be required for deployment or language boundaries; use shared specifications, contract tests or generated definitions where consolidation is impossible.
