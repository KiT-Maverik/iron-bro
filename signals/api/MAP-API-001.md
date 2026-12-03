---
id: MAP-API-001
name: 'Unknown Contract Versions Silently Routed to an Incompatible Schema'
summary: "An endpoint or message consumer substitutes a default or unrelated contract parser when the client's requested schema version is absent, malformed or unsupported."
source: ai
basis: literature-derived
categories: ['api', 'backend', 'reliability']
architectureStyles: ['agnostic']
supportingPublications:
    - title: 'Mark Richards, Microservices AntiPatterns and Pitfalls (1st ed., 2016), Ch. 8 — The Static Contract Pitfall, Changing a Contract, Header Versioning and Schema Versioning (pp. 43–48)'
      link: https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/
reporter: null
---

# Unknown Contract Versions Silently Routed to an Incompatible Schema

## Problem

A service supports materially different request or message contract versions, but its dispatch logic silently interprets a missing, malformed or unsupported version as another valid format. A caller can therefore trigger a handler with different required fields or business semantics from the contract it actually sent. The core problem is an **ambiguous compatibility negotiation and validation boundary**, not the mere absence of an explicit version number on every API.

## Consequences

- A wrong schema/parser path rejects valid older clients or, worse, silently accepts fields with unintended meaning or bypasses required version-specific checks.
- Consumers and providers lose a reliable way to distinguish an unsupported version from bad input, complicating migration and diagnosis.
- Conditional parsing logic can accumulate invalid cross-version combinations that pass superficial validation.

## Detection

- Locate real contract-discriminator logic in HTTP media-type headers, API routes, message headers, envelope fields or payload schemas. Compare supported-version manifests, server routing, generated validators, consumer code and migration tests.
- Trace what happens for an absent, malformed, unknown, retired or mismatched version, and for a payload valid only under another version. Check conflicting version declarations (for example envelope versus header) and whether implicit parsing, numeric conversion or a catch-all branch silently selects the wrong validator. Check that the selected validator enforces the correct version-specific field combinations _before_ business side effects.
- Establish whether the contract deliberately documents a stable default for unversioned legacy clients. A documented and compatibility-tested default is not automatically wrong; this signal requires a credible unsupported-to-wrong-version path.
- Treat published breaking changes without a consumer transition as API-010; use this signal only where the dispatch/validation ambiguity is distinct. Inspect event consumers under BE-013 for actual compatibility failures, not two reports on one version mismatch.

## Remediation

Define unambiguous negotiation: validate the declared version and map it to a specific contract, or explicitly negotiate a compatible default only where documented and tested. Reject unsupported versions with a stable machine-readable error or provide a declared compatibility adapter. Prefer version-specific validators/discriminated schemas to a permissive union that silently accepts incompatible field sets. Add old/new-client, missing-version, unknown-version and cross-version-payload tests; maintain a sunset/migration policy for versions no longer supported.

## Exceptions

Additive backward-compatible schema evolution can work without explicit numeric version fields. Fixed internal protocols, content negotiation, URI versioning or well-defined default versions may all be valid. A missing version header is not by itself a defect unless it violates the published negotiation contract or selects unsafe semantics.

## Supporting publications

- [Mark Richards, _Microservices AntiPatterns and Pitfalls_ (1st ed., 2016), Ch. 8 — The Static Contract Pitfall, Changing a Contract, Header Versioning and Schema Versioning (pp. 43–48)](https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/)
