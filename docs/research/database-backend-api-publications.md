# Database, Backend and API — source review bibliography

Reviewed on 2026-12-02 for the Iron Bro source-enrichment PR. This index separates **individual authored articles**, **institutional documentation/guidelines**, **community security guidance**, and **academic research**. It records source-to-signal mapping, not claims that defects occurred inside the publishing organization.

A signal is an investigation lead, not a defect verdict. Repository context and valid exceptions determine whether the problem exists. AI authorship is not proof of low code quality.

## Database and ORM

| Source (type) | Author / organization attribution | Catalog use |
| --- | --- | --- |
| [What is the N+1 Query Problem and How to Solve it?](https://planetscale.com/blog/what-is-n-1-query-problem-and-how-to-solve-it) (authored article) | JD Lien; published by PlanetScale. Employment not independently verified | DB-001 |
| [Efficient Querying — EF Core](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying) (official documentation) | Microsoft Learn; no individual author attribution asserted | DB-001–DB-005 |
| [Query optimization — Prisma ORM v7](https://www.prisma.io/docs/orm/v7/prisma-client/queries/advanced/query-optimization-performance) (official documentation) | Prisma documentation; not an individual employment attribution | DB-001, DB-003 |
| [Introduction to Prisma Client — v7](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/introduction) (official documentation) | Prisma documentation | DB-010 |
| [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (community documentation) | PostgreSQL project; not a corporate article | DB-002, DB-005 |
| [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) (community documentation) | PostgreSQL project; not a corporate article | DB-006, DB-007 |
| [Online migrations at scale](https://stripe.com/blog/online-migrations) (authored company article) | Jacqueline Xu; Stripe, historical article affiliation (2017) | DB-008, DB-009 |

## Backend reliability

| Source (type) | Author / organization attribution | Catalog use |
| --- | --- | --- |
| [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) (authored company article) | Malcolm Featonby, AWS Principal Engineer; [official biography](https://aws.amazon.com/builders-library/authors/malcolm-featonby/) | BE-001–BE-003 |
| [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (authored company article) | Marc; page labels author AWS Employee (published 2019); no current-employment claim | BE-001, BE-004–BE-007 |
| [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) (authored company article) | Brandur Leach; Stripe API Experience byline (2017); historical affiliation | BE-001, BE-006 |

## API contracts

| Source (type) | Author / organization attribution | Catalog use |
| --- | --- | --- |
| [AIP-158: Pagination](https://google.aip.dev/158) (Google API Improvement Proposal) | Institutional API guidance; no named employee attribution | API-001, API-003, API-007 |
| [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) (institutional guidelines) | Zalando SE; no named employee attribution asserted | API-001–API-006; SE-012, SE-017 |

## Security and research — enriched existing signals

| Source (type) | Attribution | Catalog use |
| --- | --- | --- |
| [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html) (community security guidance) | OWASP, not a named employee | SE-011 |
| [OWASP API3:2023 Broken Object Property Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/) (community security guidance) | OWASP | SE-011, SE-013 |
| [OWASP API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/) (community security guidance) | OWASP | SE-014 |
| [OWASP API4:2023 Unrestricted Resource Consumption](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/) (community security guidance) | OWASP | SE-015 |
| [Security Analysis of LLM-Generated Web API Backends](https://www.utupub.fi/items/f37655c9-68dd-4875-b1c4-eea3ce308734/full) (2026 academic paper) | Abdul Ali Khan, Sampsa Rauti, Tuomas Mäkilä; University of Turku archive, not a corporate incident report | SE-011; context only for broader AI-code risk |

**Academic-study limitation:** The paper reports controlled assessment of 75 generated FastAPI backends across authentication, RBAC, file uploads, payments and webhooks. Its observations justify inspection of security controls in generated services, **not** a claim that every AI-generated implementation is vulnerable or that a particular company shipped the defect.

## Deduplication and scope

- Existing canonical signals **SE-011**, **SE-012**, **SE-013**, **SE-014**, **SE-015** and **SE-017** were enriched in place; no parallel database/backend/API records were created for mass assignment, unknown-property policy, unsafe public entity exposure, object-level authorization, rate limiting or sensitive errors.
- New **DB-001–DB-010**, **BE-001–BE-007** and **API-001–API-007** focus on distinct, evidence-checkable mechanisms. Closely related signals (for example BE-001/BE-002/BE-003) have different confirmation criteria and should not be reported redundantly for the same underlying defect.
- Open concurrent signal PRs were considered during scoping. Before merging this PR, re-check the evolving catalog for semantic overlap.
- *SQL Antipatterns* by Bill Karwin is a **book**, not part of this article/documentation pass; reserve chapter-by-chapter analysis for a separate effort.
- The company note reflects **source-time attribution when evidenced**, never a claim of current employment without verification. Organizational publication is not proof of an actual incident at that organization.
