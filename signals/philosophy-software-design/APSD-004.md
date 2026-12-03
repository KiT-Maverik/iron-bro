---
id: APSD-004
name: 'Internally Knowable Decisions Delegated to API Callers'
summary: 'A commonly used operation forces consumers to repeat configuration or supply values that the responsible module can determine safely itself.'
source: ai
basis: literature-derived
categories: ['architecture', 'api', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Ch. 5, Section 5.7; Ch. 8, Sections 8.1-8.3'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Internally Knowable Decisions Delegated to API Callers

## Problem

An API makes callers provide mechanical details that are already available to the callee or have one valid common-case choice. Repeating that choice across callers leaks lower-level rules into unrelated code. For example, a response builder requires each caller to copy a protocol version from the original request even though the response component already has the request.

## Consequences

- Multiple consumers independently duplicate the same mechanics and can provide inconsistent values.
- Common operations become harder to use correctly and require more knowledge than their purpose warrants.
- Future changes to an internal default or derivation rule spread across callers instead of remaining local.

## Detection

1. Identify a parameter, setup call or configuration option repeated by most consumers. Determine whether the responsible component already possesses the data needed to derive it or can apply a well-defined safe common-case default.
2. Trace actual call sites and show how an omitted, stale or inconsistent value can change behavior or force coordinated maintenance.
3. Check whether consumers legitimately need different choices, a contextual policy, observable configuration or security-sensitive explicit consent. A common-looking value is not necessarily callee-owned.
4. Confirm that centralizing the rule measurably reduces caller work or a real correctness risk. Do not report optional parameters, explicit critical policy controls or mere configurability as defects.

**Configuration handoff check (Ousterhout, Chapter 8):** inspect retry intervals, buffer sizing, cache capacity and other knobs exposed to consumers. Determine whether users have information to choose better values or whether the module can compute safe, adaptive defaults from real measurements. Demonstrate needless caller burden or drift; configuration and overrides are legitimate where workloads, objectives, operational priorities or security policy genuinely differ.

## Remediation

Compute reliably derivable fields within the owning component and provide documented defaults for routine behavior. Keep narrowly scoped overrides for true exceptions; validate them against invariants. Preserve auditability where an explicit choice matters. Add tests for the normal behavior and for supported overrides.

## Exceptions

Security boundaries, payment semantics, authorization scopes, performance tuning or workload-dependent policies can require explicit caller intent. Defaults that hide important policy choices or silently change outcomes are worse than an explicit parameter.
