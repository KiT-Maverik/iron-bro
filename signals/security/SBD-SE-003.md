---
id: SBD-SE-003
name: 'Security-Relevant Feature Toggle States Lack Effective Release Verification'
summary: 'Feature flags can expose unfinished or protected behavior when their production configuration and consequential interactions are not verified.'
source: ai
basis: literature-derived
categories: ['security', 'testing', 'ci']
supportingPublications:
    - title: 'Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 8 §8.3, pp. 201–210'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Security-Relevant Feature Toggle States Lack Effective Release Verification

## Problem

A build/runtime feature flag controls the availability of an unfinished endpoint, security-sensitive behavior or policy-dependent feature, while the production-effective state and interactions with other flags lack meaningful pre-release verification. Normal tests run under a different configuration, allowing a changed flag value to expose an incomplete API path. The book illustrates a deployment configuration merge accidentally enabling an unfinished public API before its authorization rules existed. Feature visibility is never a replacement for server-side authorization.

## Consequences

- Confidential or privileged behavior can become reachable before its security requirements are implemented.
- Flag interactions expose combinations absent from happy-path tests.
- Unauthorized or unaudited runtime flag changes make incidents difficult to reconstruct.

## Detection

1. Identify flags controlling protected operations and inspect their behavior, dependencies, intended deployment states, expiration and owners.
2. Trace effective production values from code defaults through configuration overlays and runtime providers. Determine whether release checks verify actual exposure under those values rather than a locally assumed flag state.
3. Trace combinations of flags affecting shared access paths and domain invariants. Test consequential reachable combinations or demonstrate equivalent constraints that exclude unsafe ones. Exhaustively checking an infeasible Cartesian product is not an unconditional requirement.
4. Check whether production flag changes have sufficient authorization and auditability; identify who can change a critical flag and how the active value and change history are determined.
5. Confirm an actionable release/configuration assurance gap involving meaningful risk. A harmless cosmetic flag without sensitive effects does not qualify.

## Remediation

Use restrictive production defaults for unfinished behavior; gate releases on tests of effective security-relevant flags and realistic interactions. Keep authorization and state invariants independent of a rollout toggle. Reduce flag lifetime and incompatible combinations; restrict and audit privileged flag changes. Risk-based combinatorial tests may be adequate when justified by the dependency graph.

## Exceptions

A complete and independently authorized feature may safely use a gradual rollout flag. A flag provider may already enforce tested policies, permissions and audit history. Not every noncritical toggle needs exhaustive state-matrix checks.

## Catalog overlap

SE-016 concerns unsafe defaults; SE-010 concerns development settings accidentally deployed; SE-019 concerns missing operation authorization; LC-004 concerns conditional compilation generally. Use the strongest causal finding and do not duplicate one exposed endpoint across signals.
