---
id: RI-TE-001
name: 'Integration Tests Omit Transport and Protocol Faults'
summary: 'External integration tests use healthy mocks or services but do not exercise credible noncompliant transport, timing or protocol behavior.'
source: ai
basis: literature-derived
categories: ['testing', 'reliability', 'backend']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 2, §2.5; Ch. 4, §4.1 (Countering Integration Point Problems); Ch. 5, §5.7 (Test Harness)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Integration Tests Omit Transport and Protocol Faults

## Problem

A critical integration path is tested only against a responsive mock, idealized success/error payloads or a cooperative real dependency. No test drives the consumer through credible connection stalls, premature disconnects, malformed framing, partial responses, timeout boundaries or resource exhaustion, where the integration can hang or propagate failure.

## Consequences

- The integration may pass functional QA while deadlocking threads, leaking resources or failing to recover during actual network/device faults.
- Application-layer mocks can miss errors from the transport and client-library layers.

## Detection

- Identify critical dependency boundaries and inspect whether test substitutes actually reproduce slow/no responses, dropped connections, malformed payloads and overload; check timeout/cancellation, resource-release and recovery assertions.
- Choose failures justified by the implementation's protocol and resilience contract. Verify realistic harness faults reach the same client/transport boundary as production code.
- Distinguish this precise boundary-fault gap from general negative test coverage (TE-017); avoid reporting both for one missing scenario.

## Remediation

- Introduce controlled integration fault simulation (e.g., local proxy, dedicated mock server, test harness or chaos test) under representative load; assert latency bounds, isolation, cleanup, retry limits and recovery.
- Keep such scenarios deterministic and isolated from production. Complement rather than replace unit, contract and happy-path tests.

## Exceptions

- Some paths are noncritical or deliberately best-effort, and existing staging/system-level fault tests may already demonstrate the required behavior. Full network-fault simulation is unnecessary for every integration.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 2, §2.5; Ch. 4, §4.1 (Countering Integration Point Problems); Ch. 5, §5.7 (Test Harness)](https://openlibrary.org/books/OL8592978M/Release_It%21)
