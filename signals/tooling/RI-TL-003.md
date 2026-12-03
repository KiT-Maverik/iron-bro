---
id: RI-TL-003
name: 'Replicated Service Configuration Drifts Without a Consistency Check'
summary: 'Replicas of the same production service independently hold supposedly identical settings without verification or controlled rollout.'
source: ai
basis: literature-derived
categories: ['tooling', 'reliability', 'cloud']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 14, §14.2 (Configuration Files: per-machine synchronization)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Replicated Service Configuration Drifts Without a Consistency Check

## Problem

A horizontally scaled service relies on identical routing, authorization, integration or feature configuration across replicas, but operator-managed local files or settings can diverge without intentional per-instance overrides or automated convergence checks.

## Consequences

- Requests to different replicas produce inconsistent behavior, partial failures or security policy bypasses depending on which node handles them.
- The drift may survive incidents and rolling upgrades because individual instances remain locally healthy.

## Detection

- Identify keys expected to be identical across replicas versus keys deliberately host-specific. Trace configuration generation, secret distribution, reconciliation, drift detection and rollout/version labels.
- Inspect actual or test-environment values for supported key sets; check whether validated centralized configuration, orchestration or immutable deployments already enforce convergence.
- Do not treat expected per-zone addresses, credentials or replica identities as drift. Prefer AR-015 if the root issue is independently maintained _definitions_ rather than effective replica divergence.

## Remediation

- Use declarative shared desired-state configuration, rollouts with checksums/version checks and drift alerts for identical settings; isolate per-instance overrides explicitly.
- Test changes on multiple replicas and verify consistent behavior across routing and recovery, without overcoupling genuinely independent failure domains.

## Exceptions

- Replicas may intentionally vary by canary cohort, zone, rollout stage or tenant; temporary controlled differences are valid when bounded and observable.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 14, §14.2 (Configuration Files: per-machine synchronization)](https://openlibrary.org/books/OL8592978M/Release_It%21)
