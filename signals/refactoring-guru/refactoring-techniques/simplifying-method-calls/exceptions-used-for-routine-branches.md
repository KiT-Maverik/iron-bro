---
id: RG-RT-022
name: 'Exceptions Used for Routine Branches'
summary: 'A predictable normal condition is implemented by throwing or catching an exception instead of expressing an ordinary branch.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 8, §8.4, pp. 198–203 — exceptional versus routine control flow'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Replace Exception with Test'
      link: https://refactoring.guru/replace-exception-with-test
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 10, Sections 10.2–10.5 — ordinary conditions modeled as exceptions'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Exceptions Used for Routine Branches

## Problem

A normal, cheaply testable condition such as a missing optional field or an out-of-range index is handled by provoking an exception and catching it to choose the next step. This obscures which outcomes are expected and which indicate defects. The problem is not using exceptions in general; it is using an exceptional mechanism as the ordinary conditional path.

## Consequences

Real failures can be accidentally swallowed alongside expected cases, stack traces and performance profiles become noisy, and debugging obscures the intended decision. Generic catch blocks may hide programming errors.

## Detection

Read the `try` body and catch clauses to determine whether the triggering condition is routine and safely testable beforehand. Check that the catch is narrowly scoped and does not also suppress network, permission or programmer errors. Quantify frequency or show an incident where an unexpected failure was mistaken for normal absence. Account for language idioms: Python's EAFP pattern, for example, is often more reliable than a pre-check.

## Remediation

Apply **Replace Exception with Test** where a stable, local guard can check the condition without changing semantics: check bounds, explicit presence or a state predicate, then take the appropriate branch. Keep genuine exceptional cases as errors, and narrow catch types. In concurrent code, prefer an atomic try-operation or typed outcome rather than a racy precondition check; test both expected absence and unexpected errors.

## Exceptions

Exceptions are appropriate for genuinely exceptional conditions, atomic operations where a pre-check would race, and language APIs that intentionally report missing entries with exceptions. Never replace a necessary error with a silent default merely to remove a catch.
