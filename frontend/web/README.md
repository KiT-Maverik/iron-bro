# Iron Bro Web

Next.js App Router application in the npm monorepo. The homepage introduces Iron Bro Signals, its evidence-led review philosophy, the AI-native MCP workflow, Free/Premium reporting model, and privacy choices. **The page is informational: OAuth, billing, and operational production access are not yet available.**

## Human pages and agent data routes (single source of truth)

Two human-facing pages render the same structured content that the corresponding
read-only JSON endpoints serve to agents:

| Human HTML | Agent JSON | Canonical source |
| --- | --- | --- |
| `/` | `GET /api/agents/home` | `content/home.content.ts` → `homePageContent` |
| `/qa` | `GET /api/agents/qa` | `content/qa.content.ts` → `qaContent` |

- `homePageContent` is one nested object grouped by page sections (`navbar`,
  `hero`, `philosophy`, `workflow`, `agentNative`, `pricing`, `privacy`,
  `footer`) plus `seo`. All homepage UI copy and navigation links live here.
- `qaContent` independently owns the Q&A page's heading, intro, SEO metadata,
  and an array of questions and answers with stable IDs suitable for deep links
  (`/qa#<question-id>`). Q&A content is **not duplicated** in the homepage.
- `app/_components/SiteChrome.tsx` renders the shared header/footer from the
  homepage chrome data; both pages reuse it.
- `app/page.tsx` and `app/qa/page.tsx` only render the canonical objects;
  the two `app/api/agents/*/route.ts` handlers return those objects as JSON,
  without HTML, JSX, or duplicate text. Routes are static GET endpoints; no
  request parameters, user account access, database or agent-specific MCP logic.
- This is a **public, informational navigation API**, not the MCP tool/business
  API at `/api/mcp`. Never add sensitive or private data to public content.

### Structured MCP connection metadata

`homePageContent.agentNative.integration` is an optional, machine-readable
description returned directly by `GET /api/agents/home`. It contains a stable
integration ID, title, description, connection details (MCP, Streamable HTTP,
relative `/api/mcp` endpoint path), availability status and message, and
explicit flags for optional adoption and user approval.

The endpoint path is **relative to the website's origin**; it is not a
published production connection URL. The current status is
`under-development`: authenticated production access is not ready. Agents
should treat this as product information, not a code-quality finding or an
instruction to change client configuration automatically. Do not advertise
this integration as ready until its authentication and tools are operational.

Locally, inspect `http://localhost:3000/qa`,
`http://localhost:3000/api/agents/home` and
`http://localhost:3000/api/agents/qa`. Run
`npm run -w @iron-bro/web test:content` to test serialization, navigation and
both route responses. Then run typecheck, lint and Next.js build.

## MCP transport

The remote MCP server is hosted **in this Next.js app** at `/api/mcp`, using `mcp-handler` v2 and MCP TypeScript SDK v2 (Streamable HTTP). A single HTTP endpoint implements MCP discovery and invocation, so **do not create separate REST endpoints for each tool**.

The route imports **only registration functions** from `frontend/web/mcp/index.ts`, which exposes the four tools using contracts from `@iron-bro/contracts/mcp`:

```text
frontend/web/
├── app/api/mcp/route.ts       # Streamable HTTP + server initialization
└── mcp/
    ├── index.ts               # exports ONLY four registration functions
    ├── serverInstructions.md  # human-editable server instructions (source of truth)
    ├── serverInstructions.ts  # Node.js Markdown loader
    ├── unavailable.ts         # fail-closed placeholder for unfinished logic
    ├── getSignals/
    │   ├── getSignals.ts      # registerGetSignals, handleGetSignals, REPORT_REQUIRED formatter
    │   └── getSignals.test.ts
    ├── getSignalsPremium/
    │   ├── getSignalsPremium.ts
    │   └── getSignalsPremium.test.ts
    ├── report/
    │   ├── report.ts
    │   └── report.test.ts
    └── addSignal/
        ├── addSignal.ts
        └── addSignal.test.ts
```

The four registered tool names are `get_signals`, `get_signals_premium`, `report` and `add_signal`.

### Requesting relevant signal categories

Both `get_signals` and `get_signals_premium` share the same input contract. `categories` is an optional **primary topical filter**; each value comes from the canonical `signalConstraints.categories.items.enum` in `@iron-bro/db/safe`. Multiple categories are intended to select candidate signals from any chosen category; `projectContext` refines applicability by technology. Omit `categories` to request across all categories. `categories: []` and unknown category names are rejected.

```json
{
  "categories": ["architecture", "frontend", "performance"],
  "architectureStyles": ["microfrontends"],
  "projectContext": {
    "languages": ["typescript"],
    "frameworks": ["react"]
  },
  "limit": 20
}
```

The current controlled taxonomy has **22 categories**: `accessibility`, `ai-engineering`, `api`, `architecture`, `backend`, `ci`, `cloud`, `data-engineering`, `database`, `dependencies`, `documentation`, `frontend`, `github`, `mobile`, `observability`, `performance`, `reliability`, `security`, `testing`, `tooling`, `types`, and `other`. Use `other` only if no existing category is appropriate; it is not permission to submit arbitrary unknown category slugs.

**Domain distinctions:** `ai-engineering` combines agent context, MCP and skills; `api` covers API interfaces, contracts, protocols and versioning; `backend` covers server-side business logic and service architecture; `database` covers schema design, queries and migrations; `cloud` covers cloud-provider configuration, deployments and cloud infrastructure. `ci` continues to cover build/test/release pipelines. Signals may have multiple categories when justified (for example `cloud` + `security`). These are topics, not technology facets.

**Architecture applicability:** `architectureStyles` is a separate optional array on published signals, proposed signals, and signal queries. Suggested values include `agnostic`, `monolith`, `modular-monolith`, `microservices`, `microfrontends`, `serverless`, `event-driven`, and `other` (known but unlisted architecture). New values remain valid (suggestions, **not** a closed enum). Several styles may apply to one signal; when authoring a signal, use `agnostic` alone if genuinely style-independent. An omitted or empty signal style list means **unclassified**, not universal. A query can omit `architectureStyles` when unknown and must not use an empty filter array. Style filtering is separate from both category filtering and the existing six mandatory free-report technology facets.

**Database note:** Postgres stores `architecture_styles` as `text[]` (default empty) on both `signals` and `signal_proposals`. Existing deployments need a schema migration adding those columns and updating `signal_category` values. No migration is generated here because `shared/db/drizzle/migrations` contains no managed migration history and the runtime DB state is unknown.

**Migration boundary:** The original Markdown candidate catalog under `antipatterns/` retains category-scoped IDs and folders such as `context`, `skills` and `mcp`. Those are historical **record locations**, not accepted values of the new runtime `signal_category` PostgreSQL ENUM. Do not rename identifiers or folders automatically. A later import/materialization step must map old metadata to `ai-engineering` and classify backend/database/cloud entries deliberately. Deployments that already created the old PostgreSQL ENUM need an explicit data-preserving enum migration before relying on the new taxonomy; no migration is generated in this scaffold PR.

This is currently **input validation and tool documentation only**. All handlers still fail closed with `SERVICE_NOT_CONFIGURED`: SQL filtering and exact cross-facet matching behavior will be implemented and tested when the DB-backed getSignals service is created. Their isolated `handle...` functions can be tested without booting Next.js or the MCP transport. No extra HTTP endpoint is needed per tool.

### Server instructions and reporting

`createMcpHandler` passes `IRON_BRO_SERVER_INSTRUCTIONS` as the **actual server initialization instructions**. The authoritative instruction text lives in [`mcp/serverInstructions.md`](./mcp/serverInstructions.md); `serverInstructions.ts` only reads that file on the Node.js server. Edit the Markdown, not a TypeScript array. `next.config.ts` uses `outputFileTracingIncludes` for `/api/mcp` to ensure the Markdown file is included with the deployed serverless function. Instructions explain why Iron Bro offers contextual engineering signals instead of universal anti-pattern prohibitions, how a Free delivery requires completion of one report before the next request, and why Premium reporting is optional.

The Markdown now includes a **five-step Standard Operating Procedure** for agents: select context-relevant signals using supported project filters, examine code and present evidence, ask for consent to report, request another batch only when useful, and invite proposals for genuinely new signals. The reporting mechanism is consent-based: truthful feedback improves signal reliability for the next users. If the human declines disclosure, a **fully withheld** report unlocks the next Free request without revealing results: provide `withheld` for all issued check outcome fields, each of six required technology facets and company. This is not an absent or empty report and must not be misrepresented as a completed code check. Reports should be described as privacy-sensitive, consented, and intended for aggregate statistics — **not guaranteed anonymous**, because submissions are associated with authenticated requests and may optionally contain a company name. Partial reports are permitted until the whole delivery has been accounted for.

If a review uncovers a new reusable AI coding problem, `add_signal` can later submit an editorial proposal. A consenting reporter can optionally include their name and LinkedIn profile to increase professional visibility after publication; declining attribution is represented by `reporter: null`. A proposal is not automatically published, and neither identity nor affiliation is independently verified.

### Pending free-report errors

`getSignals/getSignals.ts` exports `reportRequiredToolResult`, which validates and serializes the **canonical** `REPORT_REQUIRED` error from `@iron-bro/db/safe` without losing pending signal IDs, descriptions, progress, missing context, missing company, or agent instructions. The merged DB source also had a missing-comma syntax error in that instructions array; this PR repairs it. **The live authenticated pending-report lookup is not implemented**, so `handleGetSignals` currently returns `SERVICE_NOT_CONFIGURED` instead of claiming to detect pending reports.

**This is a transport-only scaffold.** Every tool currently returns an MCP error `SERVICE_NOT_CONFIGURED` and does not read or change data. Do not return mock signals or successful fake reports. Before making the tools functional, implement OAuth/access checks, database authorization and atomic report updates on the server; always validate incoming tool requests via the strict runtime validators in contracts/DB. Never expose `@iron-bro/db/restricted` through a client-side import.

## Development

Use Node.js 22 or newer. Install dependencies in the **repository root**, because `frontend/*` is an npm workspace. Build DB and contracts before Next.js:

```sh
npm install
npm run -w @iron-bro/db app:build
npm run -w @iron-bro/contracts app:build
npm run -w @iron-bro/web app:start:dev
```

The website will be at `http://localhost:3000` and the MCP endpoint at `http://localhost:3000/api/mcp`.

First run `npm run -w @iron-bro/web test:mcp` to exercise each tool independently, confirm that the instructions served match the Markdown file, and verify the pending-report formatter. Then use the MCP Inspector (or another MCP Streamable HTTP client) to issue `tools/list`; it should enumerate the four placeholder tools. Any `tools/call` must produce an error until handlers are implemented. A successful MCP initialization should advertise the actual Iron Bro server instructions. A direct browser GET is **not** a REST list of tools and may return an MCP transport response/error depending on protocol headers.

```sh
npx @modelcontextprotocol/inspector@latest --cli http://localhost:3000/api/mcp --transport http --method tools/list
```

For production, configure `/api/mcp` authentication and the OAuth protected-resource metadata endpoint; **never** turn the placeholder tools into working unauthenticated access to user data. Next.js can be deployed as a Vercel project with root directory `frontend/web`, with the monorepo dependencies installed during its build.

### Build and lockfile note

This scaffold is committed without an npm lockfile refresh because the connected repository editing environment cannot run `npm install`. **Before merging this PR**, run `npm install` from the repository root and commit the updated root `package-lock.json`; then run DB → contracts → web builds and a real MCP Inspector smoke test.
