---
id: RI-OB-004
name: 'Distributed Operations Lack a Reliable Correlation Identifier'
summary: 'Requests crossing multiple workers and services cannot be reconstructed because consequential logs or traces omit transferable operation identity.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 13 §13.4.2, pp. 334–337'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.4 (Logging: Final Notes)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Distributed Operations Lack a Reliable Correlation Identifier

## Problem

A multi-step business action spans services, callbacks, queues or asynchronous workers but records cannot be joined to one logical request or transaction. Similar errors from concurrent customers become indistinguishable during troubleshooting.

## Consequences

- Incident diagnosis requires guessing temporal coincidences across unrelated logs and may misattribute failures.
- Partial execution and duplicated operations are harder to distinguish when a request spans multiple components.

## Detection

**Executable version and instance attribution (Secure by Design, Chapter 13):** For a consequential failure spanning multiple deployed versions or instances, check whether the correlated event also identifies the emitting service, effective release/build version and instance or workload identity. A transaction ID alone may show which services participated but not which buggy rollout executed a step. Verify that existing tracing/resource attributes already supply this without duplicating every field; avoid logging secrets or treating semantic version numbers as sufficient instance identity.

- Trace one representative transaction across ingress, remote calls, queue messages, workers and logs. Check stable request/trace/correlation IDs, propagation through asynchronous boundaries and how retries retain or link identities.
- Try to reconstruct a failed operation from available logs/traces alone under concurrent load. Check whether tracing infrastructure already supplies sufficient correlation without duplicating fields in all log messages.
- Do not require personally identifying user/session IDs for correlation. Arbitrary opaque IDs are usually safer.

## Remediation

- Generate or accept a safe operation correlation identifier at the appropriate boundary; propagate it to child spans, queue metadata and event/log fields without exposing secrets.
- Use a standard trace context where available and document retry/child-operation relations. Sample appropriately while preserving critical diagnostics.

## Exceptions

- Single-process atomic operations with sufficient native tracing or low consequence may not need an additional custom correlation field.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.4 (Logging: Final Notes)](https://openlibrary.org/books/OL8592978M/Release_It%21)
