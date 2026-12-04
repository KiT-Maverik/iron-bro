# Backend outbound contract audit — PR #117

This inventory is the evidence for replacing redundant validation of **newly constructed successful responses** with shared, statically checked output types. Names such as `visitorRoute.*` and `mcpApiRoutes.*` are source-defined route identifiers, not invented URL aliases. The existing errors (400/401/403/404/409/500) remain separate from successful response types.

## Public visitor endpoints

| Route (under `apiModule.visitor`) | Success contract                         | Projection / boundary                                                                   |
| --------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| `visitorRoute.signal.index`       | `PublicCatalogListSignals_Output_Schema` | Published summary-only select; server cursor encoding                                   |
| `visitorRoute.signal.getById`     | `GetSignal_Output_Schema`                | Explicit published fields, nested persisted JSON validated, privacy-filtered statistics |
| `visitorRoute.signal.statistics`  | `GetSignalStatistics_Output_Schema`      | Owner-independent aggregate thresholds and bucket suppression                           |
| `visitorRoute.set.index`          | `ListSignalSets_Output_Schema`           | Explicit curated set identity                                                           |
| `visitorRoute.set.getById`        | `GetSignalSet_Output_Schema`             | Explicit set and published member summary columns                                       |
| `visitorRoute.set.analytics`      | `GetSignalSetAnalytics_Output_Schema`    | Suppressed/nullable public aggregates                                                   |
| `visitorRoute.book.index`         | `ListBooks_Output_Schema`                | Explicit bibliographic public columns                                                   |
| `visitorRoute.book.getBySlug`     | `GetBook_Output_Schema`                  | Explicit detail, no persistence metadata or raw signal IDs                              |
| `visitorRoute.reporter.index`     | `ListReporters_Output_Schema`            | Opted-in contributors only, publicId (not userId)                                       |
| `visitorRoute.reporter.getById`   | `GetReporter_Output_Schema`              | Opted-in public profile and published summaries only                                    |

The unlisted `GET /api/reviews/share/:token` uses `PublicReviewSummary_Output_Schema`, deliberately omitting owner IDs, logical-review ID and visibility. Token-protected `GET /api/reviews/:reviewSessionId/results` uses `ReviewCiResults_Output_Schema` and still requires an active Premium subscription. `GET /health` returns the static infrastructure value `{ status: 'ok' }`; it is not a versioned business API.

## Authenticated MCP HTTP endpoints

All `mcpApiRoutes.*` operations are protected by the existing internal service identity. `createMcpRoute` binds its request schema and canonical success schema **statically**. It calls `schema.parse(req.body)` on incoming untrusted requests but does not parse successful server-generated responses.

| MCP route name          | Canonical successful HTTP response         |
| ----------------------- | ------------------------------------------ |
| `getSets`               | `GetSetsApi_Response_Schema`               |
| `getSignals`            | `GetSignalsApi_Response_Schema` (Free)     |
| `getSignalsPremium`     | `GetSignalsPremiumApi_Response_Schema`     |
| `getReviewSignals`      | `GetReviewSignalsApi_Response_Schema`      |
| `getSampledSignals`     | `GetSampledSignalsApi_Response_Schema`     |
| `report`                | `ReportApi_Response_Schema`                |
| `addSignal`             | `AddSignalApi_Response_Schema`             |
| `submitFeedback`        | `SubmitFeedbackApi_Response_Schema`        |
| `getReporterProfile`    | `GetReporterProfileApi_Response_Schema`    |
| `createReporterProfile` | `CreateReporterProfileApi_Response_Schema` |
| `getReviewProfiles`     | `GetReviewProfilesApi_Response_Schema`     |
| `saveReviewProfile`     | `SaveReviewProfileApi_Response_Schema`     |
| `getReviewSession`      | `GetReviewSessionApi_Response_Schema`      |
| `completeReviewSession` | `CompleteReviewSessionApi_Response_Schema` |
| `getPrivateSets`        | `GetPrivateSetsApi_Response_Schema`        |
| `savePrivateSet`        | `SavePrivateSetApi_Response_Schema`        |
| `deletePrivateSet`      | `DeletePrivateSetApi_Response_Schema`      |
| `createReviewCiToken`   | `CreateReviewCiTokenApi_Response_Schema`   |
| `revokeReviewCiToken`   | `RevokeReviewCiTokenApi_Response_Schema`   |
| `createWebLoginCode`    | `CreateWebLoginCodeApi_Response_Schema`    |

The distinct `deliverFreeSignals`, `deliverPremiumSignals`, `deliverReviewSignals`, `deliverSampledSignals` operations have route-specific return types. The core construction and persisted replay use `DeliveryResult`, a tagged union pairing every variant with its canonical response contract. `deliverSignals` remains a compatibility facade for integration tests.

## Authenticated account and browser endpoints

| HTTP endpoint                        | Canonical successful response              |
| ------------------------------------ | ------------------------------------------ |
| `GET /api/user/reporter-profile`     | `ReporterProfileApi_GetResponse_Schema`    |
| `POST /api/user/reporter-profile`    | `ReporterProfileApi_Response_Schema`       |
| `PATCH /api/user/reporter-profile`   | `ReporterProfileApi_Response_Schema`       |
| `POST /api/web/auth/exchange`        | `WebLoginExchange_Output_Schema`           |
| `POST /api/web/auth/logout`          | `WebLogout_Output_Schema`                  |
| `POST /api/web/signals/search`       | `SearchReviewProfileSignals_Output_Schema` |
| `GET /api/web/me`                    | `WebMe_Output_Schema`                      |
| `GET /api/web/reviews`               | `WebReviewHistory_Output_Schema`           |
| `GET /api/web/reviews/compare`       | `WebReviewComparison_Output_Schema`        |
| `GET /api/web/reviews/:id`           | `WebReviewDetail_Output_Schema`            |
| `PATCH /api/web/reviews/:id`         | `WebReviewDetail_Output_Schema`            |
| `POST /api/web/reviews/:id/complete` | `GetReviewSession_Output_Schema`           |
| `POST /api/web/reviews/:id/cancel`   | `WebReviewDetail_Output_Schema`            |
| `POST /api/web/reviews/:id/share`    | `WebReviewSharing_Output_Schema`           |
| `GET /api/web/profiles`              | `GetReviewProfiles_Output_Schema`          |
| `POST /api/web/profiles`             | `SaveReviewProfile_Output_Schema`          |
| `GET /api/web/private-sets`          | `GetPrivateSets_Output_Schema`             |
| `POST /api/web/private-sets`         | `SavePrivateSet_Output_Schema`             |
| `DELETE /api/web/private-sets/:id`   | `DeletePrivateSet_Output_Schema`           |

Browser pages and Next server actions consume these _same_ contracts with receiving-side runtime Zod validation; no local interface duplicates or `response.json() as T` assumptions remain for these endpoints. The browser logout proxy does not consume its remote JSON and always clears the local cookie.

## Legitimate parsing and storage boundaries retained

- **Inbound requests:** all incoming MCP, visitor, account and browser request schemas still use `parse`/`safeParse`; report/proposal authoring validators continue enforcing persistence rules.
- **Persisted idempotency receipt:** `issuanceIdempotency.ts` parses the JSONB receipt on replay against the schema matching the tagged variant; this is an untrusted storage read, not a constructed response.
- **Persisted nested signal JSONB:** `projectSignalNested` validates persisted reporter attribution and supporting-publication aggregates with strict nested canonical schemas, rather than assuming TypeScript/Drizzle annotations sanitize JSON.
- **Persisted Review Profile config:** `ReviewProfileConfig_Schema.parse` validates JSONB when loaded for delivery, preview or owner retrieval, retaining the intended defaults and rejecting unrecognized keys.
- **Public statistics:** `organizeSignalStatistics` continues validating DB-derived bucket dimensions and excluding arbitrary values/free text.
- **Untrusted pagination cursors:** decoded cursor payload parsing stays in the input contract, and the typechecked _new cursor constructor_ no longer parses its own object.
- **Frontend/MCP clients:** receiving-side `postMcpApi`, visitor clients and browser review pages still validate remote JSON; the backend removal does not weaken these boundaries.
- **Privacy:** identity/access checks, premium entitlement, consent, withholding, scoped query columns and redaction of share tokens from stored replay receipts remain in place. `satisfies` by itself strips no extra properties; projections and nested storage checks are deliberate.

## Synchronization with current develop

The public visitor catalog permits an empty filter set, all seven independent technology facets, agnostic matching, and a filtered `totalCount` computed independently of the cursor. The public endpoint returns `Promise<PublicCatalogListSignals_Output>` and builds its response with `satisfies PublicCatalogListSignals_Output`; the generic list contract makes `totalCount` optional for other existing consumers. Every cursor facet is explicitly preserved in a statically typed cursor payload; untrusted cursor decode still uses runtime Zod validation. Current develop's category/facet validation, no-filter and slug-or-UUID detail lookup behavior is preserved. New HTTP integration covers required count, unfiltered catalog, a real facet-bound cursor, and a detail lookup by slug.

## Regression evidence

- `shared/contracts/api/outputTyping.typecheck.ts` — negative compile-time contract shapes.
- `backend/server/routes/mcp/createMcpRoute.typecheck.ts` — negative route/operation and tagged-variant type checks.
- `backend/server/services/mcp/reviewSessions.postgres.integration.ts` — live HTTP Free/Premium/Review/Sampled success and idempotent replay, entitlement and privacy rules.
- `backend/server/services/mcp/apiContracts.postgres.integration.ts` — public catalog/book/reporter and browser review, auth, sharing, CI and public projection HTTP success contracts.
- Existing client-side shared-contract tests, server negative-route tests and DB lifecycle tests are retained.

## Deployment and version skew

Static types guarantee compatibility for code built together. Independently deployed backend/frontend versions may still disagree on required fields (e.g. `totalCount` on an older catalog backend). Coordinate rollout and keep receiving-side Zod validation. Do not widen strict canonical schemas to hide a stale deployment.
