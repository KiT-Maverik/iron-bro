# Database, Backend and API — source review bibliography

Reviewed on 2026-12-02 for the Iron Bro source-enrichment PR. This index separates **individual authored articles**, **institutional documentation/guidelines**, **community security guidance**, and **academic research**. It records source-to-signal mapping, not claims that defects occurred inside the publishing organization.

A signal is an investigation lead, not a defect verdict. Repository context and valid exceptions determine whether the problem exists. AI authorship is not proof of low code quality.

## Database and ORM

| Source (type)                                                                                                                                                  | Author / organization attribution                                        | Catalog use    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------- |
| [What is the N+1 Query Problem and How to Solve it?](https://planetscale.com/blog/what-is-n-1-query-problem-and-how-to-solve-it) (authored article)            | JD Lien; published by PlanetScale. Employment not independently verified | DB-001         |
| [Efficient Querying — EF Core](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying) (official documentation)                              | Microsoft Learn; no individual author attribution asserted               | DB-001–DB-005  |
| [Query optimization — Prisma ORM v7](https://www.prisma.io/docs/orm/v7/prisma-client/queries/advanced/query-optimization-performance) (official documentation) | Prisma documentation; not an individual employment attribution           | DB-001, DB-003 |
| [Introduction to Prisma Client — v7](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/introduction) (official documentation)            | Prisma documentation                                                     | DB-010         |
| [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (community documentation)                                                          | PostgreSQL project; not a corporate article                              | DB-002, DB-005 |
| [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) (community documentation)                                                    | PostgreSQL project; not a corporate article                              | DB-006, DB-007 |
| [Online migrations at scale](https://stripe.com/blog/online-migrations) (authored company article)                                                             | Jacqueline Xu; Stripe, historical article affiliation (2017)             | DB-008, DB-009 |

## Backend reliability

| Source (type)                                                                                                                                              | Author / organization attribution                                                                                                 | Catalog use           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) (authored company article)   | Malcolm Featonby, AWS Principal Engineer; [official biography](https://aws.amazon.com/builders-library/authors/malcolm-featonby/) | BE-001–BE-003         |
| [Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (authored company article) | Marc; page labels author AWS Employee (published 2019); no current-employment claim                                               | BE-001, BE-004–BE-007 |
| [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) (authored company article)                                   | Brandur Leach; Stripe API Experience byline (2017); historical affiliation                                                        | BE-001, BE-006        |

## API contracts

| Source (type)                                                                                                                 | Author / organization attribution                         | Catalog use                     |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------- |
| [AIP-158: Pagination](https://google.aip.dev/158) (Google API Improvement Proposal)                                           | Institutional API guidance; no named employee attribution | API-001, API-003, API-007       |
| [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) (institutional guidelines) | Zalando SE; no named employee attribution asserted        | API-001–API-006; SE-012, SE-017 |

## Security and research — enriched existing signals

| Source (type)                                                                                                                                                                                | Attribution                                                                                               | Catalog use                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html) (community security guidance)                                           | OWASP, not a named employee                                                                               | SE-011                                        |
| [OWASP API3:2023 Broken Object Property Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/) (community security guidance) | OWASP                                                                                                     | SE-011, SE-013                                |
| [OWASP API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/) (community security guidance)                   | OWASP                                                                                                     | SE-014                                        |
| [OWASP API4:2023 Unrestricted Resource Consumption](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/) (community security guidance)                   | OWASP                                                                                                     | SE-015                                        |
| [Security Analysis of LLM-Generated Web API Backends](https://www.utupub.fi/items/f37655c9-68dd-4875-b1c4-eea3ce308734/full) (2026 academic paper)                                           | Abdul Ali Khan, Sampsa Rauti, Tuomas Mäkilä; University of Turku archive, not a corporate incident report | SE-011; context only for broader AI-code risk |

**Academic-study limitation:** The paper reports controlled assessment of 75 generated FastAPI backends across authentication, RBAC, file uploads, payments and webhooks. Its observations justify inspection of security controls in generated services, **not** a claim that every AI-generated implementation is vulnerable or that a particular company shipped the defect.

## Deduplication and scope

- Existing canonical signals **SE-011**, **SE-012**, **SE-013**, **SE-014**, **SE-015** and **SE-017** were enriched in place; no parallel database/backend/API records were created for mass assignment, unknown-property policy, unsafe public entity exposure, object-level authorization, rate limiting or sensitive errors.
- New **DB-001–DB-013**, **BE-001–BE-014**, **API-001–API-037** and **SE-019–SE-024** focus on distinct, evidence-checkable mechanisms. Closely related signals (for example BE-001/BE-002/BE-003) have different confirmation criteria and should not be reported redundantly for the same underlying defect.
- Open concurrent signal PRs were considered during scoping. Before merging this PR, re-check the evolving catalog for semantic overlap.
- The company note reflects **source-time attribution when evidenced**, never a claim of current employment without verification. Organizational publication is not proof of an actual incident at that organization.

## Systematic follow-up — additional primary sources (2026-12-02)

This pass evaluated **18 additional distinct publications and guidance pages** beyond the 17 listed above. All are cited by at least one new or existing signal. Original links retain their source-type distinctions. Cross-cutting signals can share a mechanism with broader entries but should never produce duplicate findings about the same underlying defect.

| Source / URL                                                                                                                                                             | Type and attribution                                                                                                                        | Used in          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| [Microsoft EF Core: Tracking vs No-Tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)                                                                | Official Microsoft documentation; no individual employer byline asserted                                                                    | DB-011           |
| [Microsoft EF Core: Single vs Split Queries](https://learn.microsoft.com/en-us/ef/core/querying/single-split-queries)                                                    | Official Microsoft documentation                                                                                                            | DB-004, DB-012   |
| [Microsoft EF Core: Efficient Updating](https://learn.microsoft.com/en-us/ef/core/performance/efficient-updating)                                                        | Official Microsoft documentation                                                                                                            | DB-013           |
| [AWS: Using load shedding to avoid overload](https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/)                                             | Authored article; AWS credits **David** and labels the author Sr. Principal Engineer, AWS Agentic AI; surname not independently established | BE-008           |
| [AWS: Avoiding fallback in distributed systems](https://aws.amazon.com/builders-library/avoiding-fallback-in-distributed-systems/)                                       | Authored article; **Jacob Gabrielson**, former Senior Principal Engineer, AWS (historical byline)                                           | AR-014           |
| [Google AIP-132: List](https://google.aip.dev/132)                                                                                                                       | Institutional Google AIP                                                                                                                    | API-001, API-011 |
| [Google AIP-134: Update](https://google.aip.dev/134)                                                                                                                     | Institutional Google AIP                                                                                                                    | API-009          |
| [Google AIP-160: Filtering](https://google.aip.dev/160)                                                                                                                  | Institutional Google AIP                                                                                                                    | API-011          |
| [Google AIP-161: Field masks](https://google.aip.dev/161)                                                                                                                | Institutional Google AIP                                                                                                                    | API-009          |
| [Google AIP-164: Soft delete](https://google.aip.dev/164)                                                                                                                | Institutional Google AIP                                                                                                                    | API-012          |
| [Google AIP-180: Backwards compatibility](https://google.aip.dev/180)                                                                                                    | Institutional Google AIP                                                                                                                    | API-010          |
| [OWASP API2:2023 Broken Authentication](https://api-security.owasp.org/editions/2023/en/0xa2-broken-authentication/)                                                     | OWASP community guidance                                                                                                                    | SE-021           |
| [OWASP API5:2023 Broken Function Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa5-broken-function-level-authorization/)                         | OWASP community guidance                                                                                                                    | SE-019           |
| [OWASP API6:2023 Unrestricted Access to Sensitive Business Flows](https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/) | OWASP community guidance                                                                                                                    | SE-015           |
| [OWASP API7:2023 Server Side Request Forgery](https://api-security.owasp.org/editions/2023/en/0xa7-server-side-request-forgery/)                                         | OWASP community guidance                                                                                                                    | SE-020           |
| [OWASP API8:2023 Security Misconfiguration](https://api-security.owasp.org/editions/2023/en/0xa8-security-misconfiguration/)                                             | OWASP community guidance                                                                                                                    | SE-010, SE-016   |
| [OWASP API9:2023 Improper Inventory Management](https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management/)                                     | OWASP community guidance                                                                                                                    | API-008          |
| [OWASP API10:2023 Unsafe Consumption of APIs](https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis/)                                          | OWASP community guidance                                                                                                                    | SE-002, SE-022   |

**Original coverage inventory:** 35 distinct publications linked to signals in the first two passes. [Google AIP-135 Delete](https://google.aip.dev/135) was screened without a separate signal; AIP-163 was revisited and subsequently informed API-015.

### OWASP API Security Top 10 — category-level completeness

| 2023 risk                                            | Canonical signal(s) | Disposition                                                                                         |
| ---------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------- |
| API1 Broken Object Level Authorization               | SE-014              | Existing signal; cited                                                                              |
| API2 Broken Authentication                           | SE-021              | New: wrong token trust semantics                                                                    |
| API3 Broken Object Property Level Authorization      | SE-011, SE-013      | Existing signals; cited                                                                             |
| API4 Unrestricted Resource Consumption               | SE-015              | Existing signal; cited                                                                              |
| API5 Broken Function Level Authorization             | SE-019              | New: authorization of operation itself (distinct from per-object SE-014)                            |
| API6 Unrestricted Access to Sensitive Business Flows | SE-015              | Existing signal enriched with domain-sensitive abuse criteria; do not duplicate rate-limit findings |
| API7 Server Side Request Forgery                     | SE-020              | New: user-controlled server-side fetch                                                              |
| API8 Security Misconfiguration                       | SE-010, SE-016      | Existing signals; cited                                                                             |
| API9 Improper Inventory Management                   | API-008             | New: reachable unmanaged legacy route (not mere absent paperwork)                                   |
| API10 Unsafe Consumption of APIs                     | SE-002, SE-022      | Existing broad boundary validation plus new specialized upstream-API trust failure                  |

**Scope note:** This is a mapping of all ten _risk headings_ to actionable code-review signals, **not** exhaustive extraction of every example, scenario or sub-control on the OWASP website. Do not treat risks as confirmed defects in an examined repository.

### Google AIP and Zalando source coverage

| Source family                               | Sections / documents examined                                                                                                                                                    | Result and open scope                                                                                                                                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google AIP                                  | AIP-132, 134, 135, 158, 160, 161, 163, 164, 180 plus the General AIP index                                                                                                       | API-001–API-003, API-009–API-012; API-004 already addresses conditional update. AIP-135 screened without a novel signal; AIP-163 now supports API-015. **The full AIP catalog was not exhausted.**                        |
| Zalando REST and Event Guidelines           | API definition/specification, error/status semantics, idempotency, pagination, filtering, concurrency, security, deprecation, event delivery/ordering and event schema evolution | Supports API-001–API-010, BE-009–BE-013, SE-023 and security enrichment where cited. Organization-specific syntax/style mandates were not converted to universal defects. **Full clause-by-clause coverage not claimed.** |
| AWS Builders' Library                       | Idempotency, timeout/retry/jitter, load shedding, fallback behavior                                                                                                              | BE-001–BE-008 and AR-014; this is a targeted pass, not every Builders' Library article                                                                                                                                    |
| EF Core                                     | Efficient Querying, Tracking vs No-Tracking, Single vs Split, Efficient Updating                                                                                                 | DB-001–DB-005, DB-011–DB-013; only relevant documented patterns extracted                                                                                                                                                 |
| Prisma, PostgreSQL, Stripe, PlanetScale     | Original focused pages from this index                                                                                                                                           | Existing DB/BE references retained. Entire product documentation ecosystems not exhausted                                                                                                                                 |
| 2026 research on generated FastAPI backends | Source as recorded in security bibliography                                                                                                                                      | Corroborates investigating authentication and input controls; not proof of AI authorship or vulnerabilities in arbitrary repositories                                                                                     |

### Follow-up quality and merge checklist

- [x] Create canonical signals only for distinct mechanisms, with explicit detection, remediation and false-positive exceptions
- [x] Enrich the existing security signals rather than duplicating OWASP risk titles
- [x] Record corporate affiliation only with evidence; distinguish official organizational publications from author employment and from proof of a company incident
- [x] Map all OWASP API Top 10 headings to canonical review targets
- [ ] Audit every Google AIP individually; current pass sampled only the relevant operations, fields and compatibility documents
- [ ] Review every Zalando guideline clause; current pass concentrates on diagnostic code-level failures
- [ ] Check signal overlap again when other open content PRs land on master

### Event-driven backend — reviewed Zalando clauses

[Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) — sections **19–21 (Event Types, Event Categories and Event Design)** were explicitly reviewed in the follow-up. The same source is already present in the 35-source bibliography, so it is **not** counted again.

| Guideline concern                          | Added signal | Confirmable failure mechanism                                                                   |
| ------------------------------------------ | ------------ | ----------------------------------------------------------------------------------------------- |
| Duplicate events during retries/redelivery | BE-009       | Non-idempotent consumer applies business effect more than once                                  |
| Out-of-order consumer processing           | BE-010       | Older change overwrites a newer entity projection                                               |
| Event identifiers across publisher retries | BE-011       | Publisher changes ID for retransmission of the same event                                       |
| Per-entity stream partitioning             | BE-012       | Dependent changes cross unordered broker partitions without an alternative sequencing mechanism |
| Published event schema compatibility       | BE-013       | Active consumers cannot parse or interpret schema changes                                       |
| Sensitive data in event payloads           | SE-023       | Event broadcasts unnecessarily expand data access or retention                                  |

These are **engineering review cues**, not categorical rules to use Zalando's proprietary event model in all systems. Consider out-of-order-tolerant and commutative designs as valid exceptions. These six mechanisms complement BE-001–BE-003's HTTP idempotency focus and SE-004's diagnostic log disclosure scope. No new publication was added for this section.

### Account enumeration and Google AIP follow-up (2026-12-02)

Ten **additional distinct sources were linked**, raising the source count to **45** for this PR; the existing Zalando URL was reused for API-017 and is not counted again.

| Primary source                                                                                                       | Attribution                                                           | Catalog outcome                                                                                           |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)   | Community OWASP guidance; no individual corporate employment inferred | **SE-024**                                                                                                |
| [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) | Community OWASP guidance                                              | **SE-024**                                                                                                |
| [MITRE CWE-204 Observable Response Discrepancy](https://cwe.mitre.org/data/definitions/204.html)                     | MITRE institutional classification                                    | **SE-024**                                                                                                |
| [AIP-151: Long-running operations](https://google.aip.dev/151)                                                       | Institutional Google AIP                                              | **API-013**                                                                                               |
| [AIP-153: Import and export](https://google.aip.dev/153)                                                             | Institutional Google AIP                                              | **API-014**                                                                                               |
| [AIP-193: Errors](https://google.aip.dev/193)                                                                        | Institutional Google AIP                                              | **API-014**, enrich **API-006**                                                                           |
| [AIP-163: Change validation](https://google.aip.dev/163)                                                             | Institutional Google AIP                                              | **API-015** (revised from earlier screen-only disposition)                                                |
| [AIP-129: Server-modified values and defaults](https://google.aip.dev/129)                                           | Institutional Google AIP                                              | **API-016**                                                                                               |
| [AIP-211: Authorization checks](https://google.aip.dev/211)                                                          | Institutional Google AIP                                              | Enrich **SE-014**; existence disclosure when authorization fails, distinct from account-login enumeration |
| [AIP-154: Resource freshness validation](https://google.aip.dev/154)                                                 | Institutional Google AIP                                              | Enrich **API-004**                                                                                        |
| [Zalando RESTful API and Event Guidelines — Caching](https://opensource.zalando.com/restful-api-guidelines/)         | Existing institutional Zalando SE guideline                           | **API-017**, authenticated/private response shared-cache isolation                                        |

**Earlier accounting note:** The PR had 49 new records at the previous checkpoint and changes 10 signals that existed before the PR; API-004 and API-006 were created within this PR and later enriched, so they are counted among the 49 new records, not as two additional pre-existing changes.

**User-origin signal:** SE-024 was explicitly raised in this conversation and is marked `source: human`; its `basis: literature-derived` is a separate statement about technical support. The condition is an externally distinguishable failure response for _existing versus non-existing accounts_, not merely a detailed internal exception (SE-017). The record checks message body, status, headers, redirects, consistent timing difference and password-recovery endpoints, with privacy-policy exceptions.

**Diagnostic boundaries:** API-013 is about accepted-versus-completed async semantics; API-014 is about undisclosed partial results; API-015 is a documented no-commit validation contract; API-016 is silent rewriting of client-owned values; API-017 is verified cross-principal cache scope failure, not a generic ban on HTTP caching.

The review remains a **targeted pass**. No claim of exhaustive Google AIP or Zalando guideline clause coverage is made; style-only mandates and duplicate mechanisms were deliberately omitted.

## Third focused Google AIP / Zalando pass (2026-12-02)

**11 additional distinct sources** were linked to signal metadata (ten supporting new signals, plus AIP-155 enriching existing signals), increasing the cumulative total from **45 to 56**. Zalando is reused and not counted twice.

| Source                                                                                             | Publication attribution                                                             | Disposition                                                                                                    |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [AIP-159: Reading across collections](https://google.aip.dev/159)                                  | Google institutional API guidance                                                   | **API-018**; cross-collection scope and completeness                                                           |
| [AIP-217: Unreachable resources](https://google.aip.dev/217)                                       | Google institutional API guidance                                                   | **API-018**; signal unreachable sources of a partial read                                                      |
| [AIP-165: Criteria-based delete](https://google.aip.dev/165)                                       | Google institutional API guidance                                                   | **API-019**; dangerous broad destructive filtering                                                             |
| [AIP-235: Batch methods: Delete](https://google.aip.dev/235)                                       | Google institutional API guidance                                                   | **API-019**, **API-024**; batch safeguards and atomicity; enrich **API-014**                                   |
| [AIP-149: Unset field values](https://google.aip.dev/149)                                          | Google institutional API guidance                                                   | **API-020**; explicit default values vs absent fields                                                          |
| [AIP-214: Resource expiration](https://google.aip.dev/214)                                         | Google institutional API guidance                                                   | **API-021**; expiry contract not enforced across operations                                                    |
| [AIP-126: Enumerations](https://google.aip.dev/126)                                                | Google institutional API guidance                                                   | **API-022**; consumer handling of extensible enum values                                                       |
| [AIP-157: Partial responses](https://google.aip.dev/157)                                           | Google institutional API guidance                                                   | **API-023**; expensive details computed despite lightweight requests                                           |
| [AIP-194: Automatic retry configuration](https://google.aip.dev/194)                               | Google institutional API guidance                                                   | **BE-014**; enrich **BE-004**, **BE-007**                                                                      |
| [AIP-234: Batch methods: Update](https://google.aip.dev/234)                                       | Google institutional API guidance                                                   | **API-024**; batch atomicity; enrich **API-014**                                                               |
| [AIP-155: Request identification](https://google.aip.dev/155)                                      | Google institutional API guidance                                                   | Enrich **BE-001** and **BE-003**; no new signal                                                                |
| [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) | Zalando SE API Guild; institutional guidelines, no named individual author inferred | **API-020**, **API-022**, **API-023**, strengthen **SE-015**, **API-017**, **API-010**; existing source reused |

**Signals added:** API-018–API-024 (7) and BE-014 (1). Each requires a specific failure mode, impact, investigation steps and contextual exceptions rather than treating every ecosystem recommendation as universally mandatory. Earlier API-009 addresses updates disregarding field masks; API-020 instead checks loss of intentionally explicit zero/false values at the input boundary. API-014 concerns _silent partial failure_; API-024 concerns _violated promised atomicity_, whether or not the partial result was clearly reported.

**Review caution:** AIP-214 documents representation of resource expiration; API-021 is an explicit engineering inference that expiry must be enforced only when the resource's own contract makes expiration operationally significant. Do not infer a vulnerability from the existence of an `expire_time` column alone. Google AIP design advice is not evidence of a company production incident.

**No extra signals:** AIP-155 fits existing retry/idempotency findings; AIP-194 also reinforces retry failure classifications. Zalando's prescribed header spelling, JSON naming, version-in-URL prohibition and other house-style decisions were not promoted to universal Iron Bro defects.

### Progress and limitations

- [x] Google AIP guidance for requests, partial responses, enumeration, cross-collection reads, unreachable resources, criteria deletion, resource expiry, batch updates/deletes, automatic retries
- [x] Zalando semantics for null/absent inputs, extensible enums, HTTP 429 backoff, cache isolation and API deprecation reviewed for code-level relevance
- [x] Cross-check new candidates against the 49 pre-existing entries introduced earlier in this PR; avoid another idempotency, pagination, or generic API compatibility clone
- [ ] Entire Google AIP index reviewed individually — **not yet complete**
- [ ] Entire Zalando guideline reviewed clause-by-clause — **not yet complete**
- [ ] Final semantic overlap audit after the other parallel content PRs land

## Fourth focused AIP / Zalando pass (2026-12-02)

**Nine additional distinct publications** were linked during this pass, raising the number of unique cited sources from **56 to 65**. Zalando's already listed guideline is reused and not counted again. Each source was checked for an actionable, evidence-based diagnostic failure rather than importing its editorial conventions.

| Source                                                                                             | Attribution                                      | Result                                                                                                                    |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| [Google AIP-128: Declarative-friendly interfaces](https://google.aip.dev/128)                      | Google institutional guidance                    | **API-029** — actual-vs-desired resource convergence reported inaccurately                                                |
| [Google AIP-141: Quantities](https://google.aip.dev/141)                                           | Google institutional guidance                    | **API-026** — real unit/scale mismatch across service boundaries (not a suffix naming rule)                               |
| [Google AIP-142: Time and duration](https://google.aip.dev/142)                                    | Google institutional guidance                    | **API-025** — ambiguous instant, local time or duration                                                                   |
| [Google AIP-210: Unicode](https://google.aip.dev/210)                                              | Google institutional guidance                    | **API-027** — canonically equivalent identifiers with inconsistent equality                                               |
| [Google AIP-216: States](https://google.aip.dev/216)                                               | Google institutional guidance                    | **API-028** — illegal lifecycle transition violates domain preconditions                                                  |
| [Google AIP-236: Policy preview](https://google.aip.dev/236)                                       | Google institutional guidance                    | **API-030** — preview and live policy evaluator disagree                                                                  |
| [Google AIP-147: Sensitive fields](https://google.aip.dev/147)                                     | Google institutional guidance                    | Enrich **SE-013** — sensitive write-only credential echoed in public API response                                         |
| [Google AIP-231: Batch methods: Get](https://google.aip.dev/231)                                   | Google institutional guidance                    | Enrich **DB-012** — batch-read contract promises a consistent snapshot                                                    |
| [Google AIP-233: Batch methods: Create](https://google.aip.dev/233)                                | Google institutional guidance                    | Enrich **API-024** — atomic batch-create precondition and rollback                                                        |
| [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) | Zalando SE API Guild, institutionally maintained | **API-025**, **API-026**, **API-031**, **API-032** — time/unit semantics, money and runtime/spec agreement; reused source |

**New signal IDs:** API-025–API-032 (8), bringing this PR to **65 new entries** and **246 catalog entries**. The count of ten previously existing entries modified within this PR does not change; DB-012 and API-024 were created earlier within this PR, while SE-013 was already counted as an existing record.

### Screened without creating a separate signal

- [Google AIP-202: Fields](https://google.aip.dev/202) describes type-specific format metadata and normalized UUID comparisons. This was treated as additional context for API-027 and API-016; no distinct new failure mode or citation was introduced in this pass.
- AIP-141 also prescribes specific field suffixes, and AIP-216 prescribes a specific enum name. These are **Google API style conventions**, not universal code-review problems.
- AIP-147 was incorporated into canonical **SE-013**, instead of inventing another generic secret-exposure signal that would overlap SE-004 and SE-017.
- AIP-231 was added to **DB-012** rather than creating another multi-query snapshot problem.
- AIP-233 reinforces **API-024** and does not automatically make all partial-success batch APIs defective.

### Interpretation and boundaries

- API-025 focuses on a measurable instant/duration misinterpretation, not a mandate for UTC in every local-civil-time system.
- API-026 requires a demonstrated or plausible _unit_ mismatch, not just noncompliance with a suffix convention.
- API-027 addresses Unicode canonical equivalence and domain identity rules; it must not be conflated with all Unicode lookalike attacks.
- API-028 requires a violated state-machine invariant; it does not demand dedicated endpoint naming when a generic update is safe.
- API-029 depends on a declarative desired/observed resource contract, rather than duplicating API-013's accepted-vs-completed async response.
- API-030 requires preview/live decision divergence rather than insisting all policy engines implement a preview.
- API-031 concerns authoritative exact-money semantics and real precision loss, not the mere presence of JSON numbers.
- API-032 is deployed protocol-vs-contract drift, narrower than AR-015's generic multiple sources of truth.
- **Full Google AIP and full Zalando clause-by-clause reviews remain incomplete.** All new claims remain proposed investigation cues, not incidents at the publishing organizations.

## Fifth focused AIP / Zalando / HTTP+JSON standards pass (2026-12-02)

**Four newly cited distinct sources** were added, bringing the tracked total from **65 to 69**: RFC 8259, RFC 9110, Google AIP-122 and Google AIP-136. The existing Zalando guideline link was reused rather than counted again. Sources are technical guidance, not evidence that these issues occurred within the publishing organizations.

| Source                                                                                             | Attribution                                                                                                   | Outcome                                                                         |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [Zalando RESTful API and Event Guidelines](https://opensource.zalando.com/restful-api-guidelines/) | Zalando SE API Guild, institutional guidance; previously counted                                              | New **API-033–API-037**                                                         |
| [RFC 8259: JSON Data Interchange Format](https://www.rfc-editor.org/rfc/rfc8259)                   | IETF standards-track RFC by Tim Bray, 2017; not a company incident                                            | **API-034**; parser disagreement on duplicate JSON object keys                  |
| [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)                            | IETF standards-track RFC edited by Roy T. Fielding, Mark Nottingham and Julian Reschke, 2022; not an incident | **API-033**; intended unsafe effects under GET/HEAD                             |
| [Google AIP-136: Custom methods](https://google.aip.dev/136)                                       | Google institutional API design guidance                                                                      | Supports **API-033**; read methods must not execute intended business mutations |
| [Google AIP-122: Resource names](https://google.aip.dev/122)                                       | Google institutional guidance                                                                                 | Supports previously added **API-027**; consistent resource name normalization   |

### Added mechanisms, with diagnostic boundaries

- **API-033**: GET or HEAD performs an intended business mutation. Do not flag incidental telemetry/logging or a harmless confirmation page.
- **API-034**: duplicate JSON keys are interpreted differently by gateway validation and backend execution. Not a complaint about all JSON with duplicates if they are rejected at the boundary.
- **API-035**: mismatched URL normalization causes materially different authorization or handler routing. Merely having trailing-slash aliases is insufficient.
- **API-036**: forward-compatible fields lost during an older client's read-modify-full-replace loop. This differs from **API-022** (unknown extensible enum breaks parsing) and **API-009** (wrong field-mask application).
- **API-037**: mutable, unpinned external OpenAPI/JSON Schema references change the effective published API contract unexpectedly. Immutable version-pinned references are valid.

### Additional AIPs screened but not promoted to signals

- [AIP-123: Resource types](https://google.aip.dev/123): principally resource type naming and annotation; no new independently actionable defect mechanism over existing identifiers and public-contract signals.
- [AIP-124: Resource association](https://google.aip.dev/124): constraints on modeling a canonical parent and relation names. Useful domain-modeling guidance, but no general code defect can be inferred from alternative valid association strategies.
- [AIP-156: Singleton resources](https://google.aip.dev/156): an API-specific modeling convention; different singleton/create/delete shapes are not universally bad code.
- Other Zalando house rules (snake_case, media-type-only versioning, path spelling, mandated link presentation) remain **style or local ecosystem policy**, not unconditional Iron Bro signals.

**Coverage limitation:** This is another **focused** pass and still not a line-by-line audit of every Google AIP or the full Zalando guidelines. The 69-source count is a bibliography accounting total; it does not imply comprehensive coverage of those publishers' documentation.
