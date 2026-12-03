---
id: PERF-006
name: 'Oversized HTTP Cookies Repeated Across Requests'
summary: 'Large cookie payloads are retransmitted and parsed on many requests even when only a small identifier or subset is needed.'
source: ai
basis: literature-derived
categories: ['performance', 'api', 'backend']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.10 (Cookie Monsters)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Oversized HTTP Cookies Repeated Across Requests

## Problem

A service persists large serialized objects or repeated application data in cookies, which browsers attach to subsequent matching requests. This multiplies upload bytes, proxy/backend parsing and potentially header-limit failures for state that is rarely needed on most requests.

## Consequences

- Per-request network, gateway, server and client uplink costs grow with cookie size and request frequency; large values can trigger rejected requests or CDN/proxy limits.
- Client storage may become stale across releases and send outdated state repeatedly, increasing defensive parsing and compatibility work.

## Detection

- Inspect actual Set-Cookie headers, cookie name/path/domain scope and the aggregate Cookie header sent on representative user journeys, including asset and API requests.
- Identify bulky repeated fields and whether the backend genuinely needs them on every request. Measure impact against real traffic, upload speed and proxy/header budgets; distinguish bounded signed/encrypted compact tokens from full business-object serialization.
- Do not flag all client-held state or JWTs merely because their contents are larger than an opaque session ID; require material size, frequency or failure exposure.

## Remediation

- Use compact identifiers or minimal claims, narrower path/domain scope and appropriate server-side or external storage when lifetime and trust needs justify it.
- Version and validate client-held formats as untrusted, and avoid relying on client cookies for authoritative prices, permissions or mutable business rules (SE-002).

## Exceptions

- Bounded self-contained session tokens are a legitimate stateless deployment trade-off; some cookie payloads intentionally save storage reads and remain well within budgets.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.10 (Cookie Monsters)](https://openlibrary.org/books/OL8592978M/Release_It%21)
