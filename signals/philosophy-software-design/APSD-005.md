---
id: APSD-005
name: 'Use-Case-Specific Policy Embedded in a General-Purpose Module'
summary: "A reusable mechanism implements one consumer's policy, forcing unrelated use cases to depend on it."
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
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 6, Sections 6.1-6.5; Chapter 9, Sections 9.4 and 9.7'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Use-Case-Specific Policy Embedded in a General-Purpose Module

## Problem

A general-purpose module directly encodes a particular caller's UI commands, workflow, presentation state, or application decision instead of exposing coherent mechanism-level capabilities. In the book's text editor, a text-store module provides `backspace` or `deleteSelection` methods coupled to UI behaviors rather than general insert/delete-range operations. The reusable mechanism then changes whenever one caller's policy changes.

## Consequences

- Changes in specialized UI or workflow behavior cascade into an otherwise stable core.
- Other consumers must learn irrelevant concepts and dependencies.
- New use cases add one-off methods or branches, inflating the core interface.

## Detection

1. Establish the module's actual responsibility and consumers. Inspect its signatures, imports and branches for concepts owned by one higher-level use case.
2. Trace a plausible supported consumer change and see whether it forces an edit to the lower-level reusable module despite no change to the mechanism's domain.
3. Verify that a small, coherent set of existing or feasible general operations would support current use cases without reimplementing nontrivial low-level mechanics.
4. Distinguish legitimate domain invariants or broadly useful defaults from caller-specific policy; a module being used by only one caller is not proof of a defect.

Unlike CC-011 (general utilities owned by a specialized module), this is _specialized policy penetrating a general mechanism_. Unlike APSD-001, it identifies the specific ownership mismatch. Report one root cause, not several overlapping signals.

## Remediation

Move application policy to the layer that owns it. Replace one-off operations in the core with meaningful general capabilities (such as range editing), while keeping storage rules, validation and complicated bulk mechanisms encapsulated in the core. Validate both existing callers and a representative new use case.

## Exceptions

An application-specific module may appropriately contain specialized code. Stable, explicitly supported convenience operations can be valuable. Do not add speculative extensibility or expose excessively granular primitives that force every caller to duplicate mechanism-level logic.
