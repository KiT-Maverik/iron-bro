---
id: RI-API-001
name: 'Reverse-Proxy Backend Identity Leaks into Public URL Generation'
summary: 'A service behind an ingress generates client-facing absolute URLs with its internal hostname, protocol or port instead of the public origin.'
source: ai
basis: literature-derived
categories: ['api', 'backend', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 13, §13.3 (Load Balancing: Reverse Proxy)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Reverse-Proxy Backend Identity Leaks into Public URL Generation

## Problem

Code constructs redirects, links or callback URLs from the backend socket's own address rather than from the configured public origin or trusted forwarding context. Behind a reverse proxy, the backend's hostname, scheme and port can differ from what the client can access.

## Consequences

- Users receive redirects and resource links targeting inaccessible private hosts, wrong ports or HTTP instead of HTTPS.
- OAuth callback, asset and absolute-URL consumers can break despite otherwise successful proxy routing.

## Detection

- Trace absolute URL creation through request handlers, email generation, redirect logic and middleware; compare backend addresses with configured public ingress origins.
- Test with differing external and internal host/scheme/port and inspect emitted Location headers, callback links and canonical URLs. Verify whether proxy headers are trusted only from the actual ingress; attacker-controlled forwarded hosts must not become arbitrary redirects.
- Do not flag relative links, correct public-origin configuration or a deliberate internal-only API where the backend address is part of the contract.

## Remediation

- Use a validated external origin or framework-supported trusted proxy configuration; preserve host/scheme/port correctly and restrict which proxies may supply forwarding information.
- Add deployment integration tests for reverse-proxied paths and canonical redirect/link generation.

## Exceptions

- Internal services may intentionally generate cluster-local URLs; some ingress layers rewrite Location headers safely under a documented contract.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 13, §13.3 (Load Balancing: Reverse Proxy)](https://openlibrary.org/books/OL8592978M/Release_It%21)
