---
id: SBD-SE-001
name: 'Untrusted XML Entity Expansion Without Effective Resource Boundaries'
summary: 'An XML ingestion path permits attacker-influenced entity expansion without effective parser, expansion, and aggregate resource limits.'
source: ai
basis: literature-derived
categories: ['security', 'reliability', 'backend']
supportingPublications:
    - title: 'Dan Bergh Johnsson, Daniel Deogun, Daniel Sawano, Secure by Design (2019), Ch. 1 §1.5 and Ch. 4 §4.3'
      link: 'https://www.manning.com/books/secure-by-design'
reporter: null
---

# Untrusted XML Entity Expansion Without Effective Resource Boundaries

## Problem

An application parses XML that can be influenced by an untrusted sender while enabling internal DTD/entity expansion, or relies on a parser's assumed defaults without checking its effective resource restrictions. A compact request can expand to an enormous in-memory representation (the _Billion Laughs_ mechanism) even when the original byte length is small. Per-request body-size limits alone do not bound expanded content, total CPU work, or aggregate concurrent parsing.

The inspectable design decision is **unbounded or insufficiently bounded interpretation of untrusted structured input**, not a particular parser vulnerability or the existence of XML.

## Consequences

- Memory/CPU exhaustion can block unrelated requests, crash an ingestion worker, or cause cascading service unavailability.
- Parser upgrades or runtime configuration changes can silently re-enable dangerous processing if the application assumes a safe default.
- Concurrent individually bounded requests can still exceed the service's aggregate resource budget.

## Detection

1. Trace each externally reachable XML ingestion path to its actual parser and effective configuration, including DTD, internal entity expansion, external entity resolution, expansion count/size limits, depth, parser version and wrapper-library defaults.
2. Establish what XML features are contractually required. Check whether the system prohibits unneeded DTD/entity features or constrains the features it must retain. Distinguish an internal-entity expansion DoS from external-entity file/URL access; they may require separate defenses.
3. Trace limits at **each layer**: compressed and raw request size, expanded representation, CPU/memory/time, concurrency/queue budget and process isolation. A simple byte-length limit or one worker memory ceiling is insufficient evidence of an aggregate bound.
4. Look for controlled negative tests using small, recursively expanding XML and large nested inputs; confirm that dangerous input is rejected or processing stops _within_ the intended budget. Run tests in an isolated, resource-limited environment, never by attacking production.
5. Report only a reachable path with inadequate effective safeguards or a defensible evidence gap. Do not conclude vulnerability solely because the code invokes an XML parser; the runtime or gateway may already enforce equivalent limits.

## Remediation

Disable DTD and entity expansion where the domain does not require them, using supported secure parser settings and verified runtime versions. Where entities are necessary, impose explicit expansion, input, work and aggregate concurrency limits; use bounded streaming, cancellation and isolation to prevent one payload from exhausting the service. Validate lexical/syntactic restrictions when they genuinely reduce exposed XML features, but do not treat an extra scan as a substitute for secure parsing. Test the configured parser after upgrades and verify limits under concurrent load.

## Exceptions

Trusted, tightly controlled documents and parsers with verified built-in limits may not require additional custom scanning. A service that intentionally supports DTD/entity features can be safe with effective isolation and quotas; blanket disabling would break legitimate contracts. The book's illustrative SAX scanner is not a mandatory implementation pattern.
