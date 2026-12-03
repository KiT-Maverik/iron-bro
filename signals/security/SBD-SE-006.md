---
id: SBD-SE-006
name: 'Data Correlation Exposes Unprotected Sensitive Relationships'
summary: 'A derived view combines individually low-sensitivity records into a sensitive relationship while retaining insufficient disclosure or retention controls.'
source: ai
basis: literature-derived
categories: ['security', 'api', 'data-engineering']
supportingPublications:
    - title: 'Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 13 §13.3.2, pp. 331–332'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Data Correlation Exposes Unprotected Sensitive Relationships

## Problem

An application joins data within one system or across contexts and services and assumes the combined result has the same confidentiality requirements as its individual inputs. A public license plate may not be private, and a location or timestamp may be innocuous alone; their combination can reveal where a person was at a specific time. Similarly, a room number becomes sensitive when linked to a named hotel guest, and aggregation can expose a profile that none of its upstream sources reveals individually.

The risky decision is **propagating insufficient access, retention or disclosure controls to an identifiable derived relationship**, not generic aggregation, reuse of public data or the number of services involved. Neither microservices nor an explicit database join are prerequisites: a single-service materialized view or export can introduce the same risk.

## Consequences

- Authorized consumers of separate low-risk datasets can obtain sensitive identity, location, behavioral or financial associations outside their intended policy.
- Derived views, cache entries, analytics exports, indexes or logs may retain sensitive correlations after source contexts no longer expose them.
- Security reviews of each source alone may miss the new disclosure introduced by their join or enrichment.

## Detection

1. Map transformations that combine identities, events, timestamps, geolocation, transactions or other context-dependent values, including API projections, search results, caches, event consumers, reporting views and analytics jobs.
2. Establish the actual confidentiality policy for **the combined relationship** and its intended viewers; a field's sensitivity cannot be inferred from a globally fixed public/private flag in isolation.
3. Trace access checks, filtering, masking, storage/retention and onward sharing for the derived object. Compare an authorized versus unauthorized consumer's access to the meaningful joined result.
4. Confirm a specific sensitive association is exposed beyond the approved audience or lifecycle. A theoretical possibility that public information _could_ be correlated is not enough when no reachable output, stored join or access-policy violation is shown.

## Remediation

Classify derived outputs according to their combined meaning and intended purpose; implement appropriate projection, row/relationship-level authorization, data minimization, retention limits and restricted export paths. Carry source provenance and context-dependent usage restrictions into aggregation where appropriate. Test representative sensitive joins and low-privilege consumers, including stale caches or downstream copies.

## Exceptions

Publicly intended correlations, approved analytics with suitable aggregation/anonymization guarantees, and authorized investigative workflows may legitimately join these inputs. This signal is not an automatic demand to hide ordinary public records or prohibit all cross-service aggregation.

## Catalog overlap

SE-013 addresses an internal entity's unauthorized fields in a response; SE-014 addresses access to protected objects; SE-023 concerns unnecessary sensitive data in broad event payloads. Prefer those narrower records when the sensitive data was already classified and the only problem is its direct disclosure. Use this signal when **the join itself creates the protected information** and its access semantics are missing.
