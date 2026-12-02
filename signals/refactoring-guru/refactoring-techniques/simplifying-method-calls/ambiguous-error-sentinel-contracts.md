---
id: RG-RT-021
name: "Ambiguous Error Sentinel Contracts"
summary: "Failure is encoded as a magic return value that callers can mistake for legitimate successful data."
source: ai
categories: ["code-quality", "api"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 10, §10.8, pp. 256–257 — avoid values with hidden error meanings"
    link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
  - title: "Refactoring.Guru — Replace Error Code with Exception"
    link: https://refactoring.guru/replace-error-code-with-exception
reporter: null
---

# Ambiguous Error Sentinel Contracts

## Problem
A method signals exceptional failure with a sentinel such as `-1`, `null` or a special string while otherwise returning ordinary data, without a distinct error contract. For example, an amount calculation returns `0` both for a valid zero amount and for a failed lookup. The concern is the possibility of silently treating failure as success, not a categorical ban on status codes or result types.

## Consequences
Callers omit checks, conflate absence with failure or propagate fabricated successful values. Diagnostic context is lost, and errors may surface much later at a different layer.

## Detection
Trace the return type, documented states and several consumers. Check whether the sentinel overlaps the valid domain, whether every caller handles it, and whether the error can be distinguished and logged. Demonstrate one ambiguous or ignored failure path before reporting. Structured status enums, typed `Result` values and protocol-defined error codes are not automatically defects.

## Remediation
For *exceptional* failures in an exception-oriented API, **Replace Error Code with Exception** and handle the specific error at an appropriate boundary. For expected validation failures, use a discriminated result type, explicit error object or checked status. Migrate callers so no success path accepts the old sentinel; test normal values, each failure case and logging/telemetry. Preserve API compatibility where contractual.

## Exceptions
Go-style explicit errors, systems/FFI status codes, streaming protocols and performance-sensitive interfaces may intentionally use return statuses. Exceptions are inappropriate for routine control flow and in environments without exception support.
