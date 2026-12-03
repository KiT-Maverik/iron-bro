---
id: DDIA-011
name: 'JSON Integer Contract Loses Precision Across Language Boundaries'
summary: "An API, message or persisted JSON value carries integer identifiers or counts beyond a consumer's exact numeric range without a lossless representation contract."
source: ai
basis: literature-derived
categories: ['api', 'database', 'types']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 4 — Formats for Encoding Data; JSON, XML and binary variants, printed pp. 110–112'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# JSON Integer Contract Loses Precision Across Language Boundaries

## Problem

A producer encodes large integers as ordinary JSON numbers while at least one required consumer decodes them using a numeric type that cannot represent the entire domain exactly (for example, JavaScript's binary64 `Number` beyond its safe-integer range). Values may silently round during parse, serialization or comparison even when the transmitted JSON is syntactically valid. This is a **wire/storage representation** problem, not a universal rule against JSON or floating-point arithmetic.

## Consequences

- Distinct entity identifiers, sequence positions or event offsets may collapse to the same numeric value, causing incorrect lookup, deduplication or ordering.
- A read-serialize-write round trip can persist a changed integer that the caller never intended to modify.

## Detection

- Inspect public schemas, message definitions, database JSON columns, serializer options and consumer-language numeric types. Locate integer fields whose allowed range includes values beyond what each consumer can represent exactly.
- Trace a value through encode, parse, business logic and re-encode; exercise boundary values around `2^53 - 1` and larger accepted integers with a round-trip assertion.
- Check whether generated clients, API gateways, ORM JSON mapping or runtime validators enforce a **safe** range or provide lossless decimal, `BigInt` or string representation. A SQL `BIGINT` by itself does not establish JSON safety.

## Remediation

- Specify numeric range and encoding per field; use a documented decimal/string representation or a lossless integer codec end-to-end when the full range is required.
- Update generated contracts and validators consistently, and add cross-language boundary/round-trip tests before changing the public representation.

## Exceptions

- Bounded counters or IDs that provably remain within every consumer's exact range are safe as JSON numbers.
- A transport/parser with a verified lossless-integer representation, or a different binary encoding with compatible reader types, may not have this problem.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 4 — Formats for Encoding Data; JSON, XML and binary variants, printed pp. 110–112](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — The supplied early-release PDF discusses JSON's unspecified numeric precision and large integers. Printed-page references are not asserted to match the 2017 final edition.
