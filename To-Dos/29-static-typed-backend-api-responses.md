# Task: Static outbound response typing across backend endpoints

> **Task-only draft PR. Do not implement this task in this branch until explicitly assigned.** The intended implementation agent should work against the then-current `develop` baseline and create implementation commits in this PR only when instructed.

## Objective

Remove **per-request runtime Zod parsing of successfully constructed outbound API responses on the backend**. Every backend success response must instead be statically type-checked by TypeScript against **the same canonical output type from `@iron-bro/contracts` that the frontend/API client consumes**.

**Asymmetry is intentional:**

- **Inbound, untrusted requests: ALWAYS validate at runtime** using `.parse()` or `.safeParse()` (query parameters, request body, route parameters, authorization-related input, MCP tool input). Do not regress this.
- **Outbound, server-constructed successful responses: DO NOT run `Output_Schema.parse(...)`/`.safeParse(...)` per request** solely to validate/transform the response. Type-check the constructed object at build time using `Output` types and TypeScript.
- **Frontend/client receiving remote HTTP JSON: KEEP runtime validation** via shared Zod response schemas (the HTTP boundary remains untrusted). This task removes redundant server-side _output_ parsing, not client-side validation, schema definitions, or test validation.
- Schema parsing used for _other_ legitimate trust boundaries (e.g. decoded external content, persisted arbitrary JSON, configuration) is **not** automatically outbound-response parsing. Audit and classify rather than blanket replace.

## Canonical contract architecture

`shared/contracts` owns canonical Zod schemas **and** their exported TS types. Use `z.input<typeof InputSchema>` for incoming data and `z.output<typeof OutputSchema>` for data returned after serialization; prefer existing exported names, e.g. `GetSignal_Output`, `ListSignals_Output`, `GetBook_Output`, `ListBooks_Output`, `ListReporters_Output`, `GetSignals_Output`. Add missing named output type exports **only in the owning contracts module**. Re-export them through the existing `@iron-bro/contracts/api` and `@iron-bro/contracts/mcp` entrypoints as applicable; avoid introducing shadow types in backend, frontend, hooks or `@iron-bro/api`.

The API client and TanStack Query hooks must continue to derive their response types from the canonical contracts; do not hand-write duplicate interfaces. No separate backend response DTO schema. Preserve existing output schemas for receiving-side runtime validation, documentation and tests.

### Required implementation pattern

For a server-created success payload, construct and return a **contract-typed object**:

```ts
import type { ListBooks_Output } from '@iron-bro/contracts/api';

export async function listBooks(): Promise<ListBooks_Output> {
    const books = await loadProjectedBooks();
    const response = { books } satisfies ListBooks_Output;
    return response;
}
```

Alternatively annotate the literal `const response: ListBooks_Output = { ... }`, or use a typed mapping function. Apply the type **at the point of constructing the response**, not merely at an unrelated wrapper that receives `any`/`unknown`. Annotations and `satisfies` must fail compilation if a required field is removed or has the wrong type. Explicit function return types are encouraged to enforce correctness across all branches (including nullable results and non-200 response paths).

**Do not substitute** `as Output`, `as unknown as Output`, `any`, non-null assertions, `@ts-ignore`, disabling strictness or no-op wrappers for actual conformance. `satisfies` does not strip unwanted properties: use explicit public projections / mappings so internal DB fields, user IDs, private records, etc., cannot leak into serialized responses.

### Example of what to replace

```ts
// Before: runtime validation on every successful request
return GetSignal_Output_Schema.parse({ ...signal, statistics });

// After: TypeScript checks the exact public payload structure at build time
const response = {
    ...signal, // only if 'signal' is already an explicit public projection
    statistics,
} satisfies GetSignal_Output;
return response;
```

Where a DB field type differs from the public contract (nullable values, JSON, numeric decimals, `Date`, etc.), **map/serialize explicitly** instead of hiding the mismatch by asserting types. TypeScript checks types, not runtime values (for example, it does not prove UUID format); retain validation at real trust boundaries when required.

## Audit scope

1. Inventory all response-producing HTTP handlers and backend services under `backend/server/routes/` and `backend/server/services/`, including visitor routes, authenticated user/web-review routes, internal MCP-facing HTTP routes and generic factories. Report which outgoing success paths currently invoke `*_Output_Schema.parse`, `.safeParse`, `z.parse`, or untyped `res.json(...)`, and which are already typed. Do not confuse request parsing with response parsing.
2. Replace backend **success-output** schema parsing with static contract types end-to-end. Eliminate output validation from the request hot path. Do not accidentally remove request validation.
3. Prefer a service returning `Promise<ContractOutput>` and a thin route returning that value. For generic routers/factories (notably `backend/server/routes/mcp/createMcpRoute.ts`, which currently accepts `Promise<unknown>`), propagate a generic/canonical output type so the compiler can verify operations. An untyped `Response.json` parameter is not a substitute for a typed service/operation return.
4. Handle **success contracts separately from expected error responses** (400, 401, 403, 404, 409, 500, etc.); maintain current status codes and error payloads. Do not make success-output type include errors merely to satisfy TypeScript.
5. Protect explicit authorization and privacy projections: no raw `select()` DB row spreading into public JSON, no unredacted internal metadata or user identity, no loss of hidden/withheld fields or premium rules.
6. Review contracts with `safeExtend`/`transform`/`default`/`coerce`: use **`z.output`** for outbound type, not `z.input`. Type-check the actual serialized JSON representation (including `null` vs `undefined` semantics).
7. Cover the output contracts used by public visitor APIs and MCP/internal APIs. If an endpoint has no canonical response schema/type, decide whether it should be introduced centrally, and document exceptions rather than inventing a local one. Identify any deliberate non-JSON endpoints (streaming, file downloads, health checks) as exceptions.
8. Avoid unrelated business-logic, DB-query, filtering, pagination, or UI behavior changes. Preserve exact response fields, order where relevant, and API compatibility.

### Known starting points (examples, not an exhaustive list)

- `backend/server/services/signals/signal.service.ts`: `ListSignals_Output_Schema.parse(...)`, `GetSignal_Output_Schema.parse(...)`, statistics response parsing.
- `backend/server/services/books/book.service.ts`: `ListBooks_Output_Schema.parse`, `GetBook_Output_Schema.parse`.
- `backend/server/services/reporters/reporter.service.ts`: `ListReporters_Output_Schema.parse`, `GetReporter_Output_Schema.parse`.
- `backend/server/services/signals/reviewProfileSignals.service.ts`: `SearchReviewProfileSignals_Output_Schema.parse`.
- `backend/server/routes/mcp/createMcpRoute.ts`: generic `operation: (...) => Promise<unknown>`, currently losing the output type.
- `shared/contracts/api/signals/getSignal.ts` and `shared/contracts/mcp/getSignals.ts` already export `GetSignal_Output` and `GetSignals_Output` and provide the model to follow.

**Important:** `develop` is the base of this draft task PR; other feature PRs (such as catalog PR #112) can add new response contracts before this is implemented. When starting implementation, rebase/merge as required and **repeat the full search against the then-current code**, instead of assuming this inventory is complete. This task PR must not merge feature code from other open PRs.

## Test and CI requirements

- **Compile-time regression:** prove a representative outbound response missing a required property or using an incorrect type fails `tsc`; include a suitable type-test strategy consistent with the repo. Do not rely on a unit test that calls Zod on every returned response to provide the compile-time guarantee.
- **Runtime API contract tests (CI/test only):** inspect successful endpoint responses and validate with shared `Output_Schema.parse` **in the tests**. Output parsing in tests is allowed; it must not run for each production request.
- Verify representative successful responses for public catalog, signal detail, books, reporters and relevant MCP routes; also verify input-validation failures and error/status behaviors.
- Ensure backend no longer executes `*_Output_Schema.parse` for successful outbound responses in the hot path, including hidden utility/helper paths; document legitimate exceptions for non-output trust-boundary validation.
- Full repo typecheck, lint, tests, production builds and existing PostgreSQL integration checks must pass. Add/extend the test suite where existing coverage of **successful** route responses is missing.
- Keep client-side runtime Zod parsing intact; the error we saw on the catalog was due to an _independently running older backend_ that did not return newly required `totalCount`. Static typing will catch same-source mismatch at compile time, but **cannot by itself guarantee compatibility with deployed old backend versions**. Include rollout/backward-compatibility considerations in PR notes; do not weaken canonical strict output contracts as a substitute for coordinated deployment.

## Acceptance criteria

- [ ] All audited JSON success endpoints use canonical `@iron-bro/contracts` exported response types statically, including service outputs and typed generic adapters.
- [ ] No redundant server-side Zod parsing solely to validate constructed success payloads.
- [ ] All untrusted incoming requests continue to use runtime schema validation.
- [ ] Shared frontend/API clients and TanStack hooks use the same canonical response definitions and retain receiving-side validation.
- [ ] No duplicate response interfaces, unsafe type casts, hidden runtime parsing, information disclosure, or contract drift.
- [ ] Compile-time type regression and successful HTTP contract tests added; error paths and backend integration tests pass.
- [ ] Any genuine exception is explicitly listed and justified in the implementation PR description.
- [ ] Implementation PR body summarizes the audit results, affected endpoints, compatibility/deployment notes, commands run and CI results.

## Scope boundary for this draft

**This draft contains the task specification only.** No modifications to server source files, client behavior, Zod contracts, CI workflows or existing PR #112 are authorized as part of creating this task.
