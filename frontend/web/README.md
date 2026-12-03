# Iron Bro Web

Next.js App Router application in the npm monorepo. The homepage introduces Iron Bro Signals, its evidence-led review philosophy, the AI-native MCP workflow, Free/Premium reporting model, and privacy choices. **The page is informational: OAuth, billing, and operational production access are not yet available.**

## Search engine and AI-agent discovery

The web app publishes the following **website-origin** resources with Next.js
App Router metadata conventions:

| URL            | Implementation    | Purpose                                                                    |
| -------------- | ----------------- | -------------------------------------------------------------------------- |
| `/robots.txt`  | `app/robots.ts`   | Permit public crawling; exclude the authenticated MCP transport `/api/mcp` |
| `/sitemap.xml` | `app/sitemap.ts`  | Canonical public pages and published signal, book, and set detail URLs               |
| `/llms.txt`    | `public/llms.txt` | Compact Markdown guide to the human pages and agent JSON discovery         |
| `/icon.svg`    | `app/icon.svg`    | Site icon (Next.js metadata file convention)                               |

`llms.txt` is an **optional proposed agent convention**, not a search ranking
standard. Its links point only to implemented website endpoints, most notably
`/api/agents/home`, which advertises the separate Express public catalog
origin and routes. It must not claim MCP authenticated production access works.

### Production site origin

Set **`SITE_URL=https://YOUR_VERIFIED_PUBLIC_SITE_DOMAIN`** for the web
deployment. The server-only setting controls absolute sitemap URLs, canonical
metadata and the `robots.txt` Sitemap directive. The known Vercel
`VERCEL_PROJECT_PRODUCTION_URL` is a fallback if `SITE_URL` is unset; the
explicit setting wins. Do not set `SITE_URL` to the **Express backend** URL:
this is the origin serving the **Next.js site**.

A Vercel `preview` deployment is intentionally `noindex` and disallowed
in robots. Production without a valid HTTPS site origin also fails closed
(noindex, disallow-all, empty sitemap) to avoid publishing invented hostnames
or localhost URLs; configure the real domain before promoting the site.
For local development, the origin defaults to `http://localhost:3000`.

The sitemap always includes `/`, `/qa`, `/signals` when the web origin is
valid. When `NEXT_PUBLIC_API_BASE_URL` points to a reachable public Express
backend, the sitemap walks the **canonical public `listSignals` API** across
the 22 categories with its 50-record cursor pages, deduplicates cross-category
IDs, and adds `/signals/{id}` for **only published DB records**. Public book and signal-set APIs also supply `/library/{slug}` and `/sets/{id}` URLs; the opt-in reporter API supplies public Hall of Fame profiles. It refreshes
hourly. An unavailable backend or unconfigured API origin leaves just the
stable static pages; it never substitutes Markdown draft records or MSW
fixtures. The current sitemap supports up to 50,000 URLs; growth beyond that
needs a sitemap split.

The homepage is already a statically rendered Server Component. It has a page-specific canonical URL and safe WebSite/Organization JSON-LD. Record pages use the published book/set/signal title and description in server-generated metadata and return a real 404 for unknown records. The root layout intentionally has no canonical URL of its own, so children cannot accidentally inherit `/`. Production with a configured site origin is indexable; previews remain `noindex`.

Run `npm run -w @iron-bro/web test:seo`, followed by typecheck, lint and the Next.js build. Against a deployed **production** site with a reachable public Express backend, run `SEO_SMOKE_BASE_URL=https://your-site npm run -w @iron-bro/web test:seo:smoke`. To check detail HTML too, set `SEO_SMOKE_SIGNAL_PATH`, `SEO_SMOKE_BOOK_PATH`, and `SEO_SMOKE_SET_PATH` to real published URLs. This makes HTTP requests and inspects raw HTML without executing JavaScript.

## Development API mocking (MSW)

The public signal pages can run **without Express or PostgreSQL** using the
development-only Mock Service Worker. No production API logic or TanStack hooks
are replaced. The handlers intercept the same `@iron-bro/api` HTTP GET requests that
the real client sends and validate responses using `@iron-bro/contracts/api`.

Copy `frontend/web/.env.example` to `frontend/web/.env.local`:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
NEXT_PUBLIC_ENABLE_MSW=true
```

Install dependencies once from the repository root with `npm ci`, then run
`npm run -w @iron-bro/web dev`. The web dev script first builds the internal
DB, contracts, API and API-hooks packages, then starts Next.js. You do **not**
need to start the backend. Avoid invoking `next dev` directly after a clean
checkout: that bypasses the required workspace build.
The example API URL is required because the existing public API client builds
absolute URLs before calling `fetch`; MSW intercepts the outgoing requests.
When `NEXT_PUBLIC_ENABLE_MSW` is absent or not `true`, requests go to the real Express backend. Production builds ignore this flag entirely. During local browser-MSW development, server-side catalog prefetch is intentionally skipped because the worker cannot intercept Node.js HTTP requests; the normal client hooks load the mock fixtures.

- `mocks/handlers.ts` implements category/limit/cursor filtering, full signal
  details and the same 400/404 JSON errors as the public API.
- `mocks/fixtures/*.ts` contains a **small, explicitly selected sample** of
  actual Markdown records from `signals/` (including SE-018 and AR-023),
  normalized to the public wire contract. This is not an automatically synced
  or complete representation of the database. Unrepresented categories show
  the empty state.
- `app/_components/MockingGate.tsx` starts the worker before rendering any
  TanStack Query consumers, preventing requests escaping to the offline backend.
  A mock startup failure is visible instead of silently falling back to live
  calls. Unhandled requests pass through as usual.
- `public/mockServiceWorker.js` is the unmodified MSW 2.15.0 generated worker,
  committed alongside the pinned `msw` development dependency. If upgrading
  MSW, run `npm run -w @iron-bro/web msw:init` to regenerate that file and
  review its diff. Do not hand-edit the generated worker.

Validate the mocked transport using
`npm run -w @iron-bro/web test:mocks`; it runs through the production public
API client with `msw/node` against the same handlers, no server or database.
This is a development/demo convenience, not evidence that records have been
published or confirmed.

## Public signal catalog (TanStack Query)

The human-facing catalog has two routes:

- `/signals?category=architecture` — category-filtered public signal summaries and cursor pagination
- `/signals/{id}` — public signal details, with problem, detection, consequences, possible remediation, exceptions, applicability, attribution and supporting publications when available

All public catalog pages (`/signals`, `/library`, `/sets` and their detail routes) prefetch published data inside Next.js Server Components using the **same canonical query keys and fetch functions** as the browser hooks. A request-scoped `QueryClient` transfers those results via `dehydrate` and `HydrationBoundary`, allowing the first HTML response to contain headings, records, and links without client-side API calls. TanStack Query retains subsequent pagination, filter navigation, cache updates, and retries. Server public HTTP fetches are revalidated every 300 seconds; the browser has its own independent stale-time policy. Pages call the separate Express backend via `@iron-bro/api` only; no DB access or credentials are exposed through Next.js.

The shared public API clients validate responses against `@iron-bro/contracts/api`. The category list is
derived from the same Zod enum that validates the public list endpoint; no
independent category registry is maintained by the frontend.

**Local API configuration:** Copy `frontend/web/.env.example` to
`frontend/web/.env.local` and set `NEXT_PUBLIC_API_BASE_URL` to your running
Express backend origin (by default `http://localhost:4000`). The frontend is
a separate Next.js process (by default `http://localhost:3000`). Public catalog
reads target `GET /api/visitor/signals?category=...` and
`GET /api/visitor/signals/{id}` on the backend, not the MCP endpoint.
Those reads send no user cookies or MCP credentials. If the origin is not
configured or the backend is down, the pages display a retryable error.

**Database boundary:** This UI lists only signals actually returned from the
PostgreSQL-backed public API. Markdown drafts in the `signals/` directory are
**not automatically imported into the database**; an empty category is an
honest empty state, not a fabricated preview from Markdown.

The web workspace `dev` and `build` scripts compile DB, contracts, API and
API hooks in dependency order. Run `npm run -w @iron-bro/web build` for a
standalone Next.js production build, or the repository root's `npm run app:build`
for the complete backend and web build. Run `npm run -w @iron-bro/web test:catalog`
for category validation and `npm run -w @iron-bro/web test:content` for navigation
and static-content integrity. Also run TypeScript and lint checks.

## Human pages and agent data routes (single source of truth)

Three informational human-facing pages render the same structured content that the corresponding
read-only JSON endpoints serve to agents:

| Human HTML | Agent JSON              | Canonical source                              |
| ---------- | ----------------------- | --------------------------------------------- |
| `/`        | `GET /api/agents/home`  | `content/home.content.ts` → `homePageContent` |
| `/qa`      | `GET /api/agents/qa`    | `content/qa.content.ts` → `qaContent`         |
| `/about`   | `GET /api/agents/about` | `content/about.content.ts` → `aboutContent`   |

- `homePageContent` is one nested object grouped by page sections (`navbar`,
  `hero`, `philosophy`, `workflow`, `agentNative`, `pricing`, `privacy`,
  `footer`) plus `seo`. All homepage UI copy and navigation links live here.
- `aboutContent` independently owns the author introduction, project motivation, experience, and LinkedIn contact CTA. Both the HTML and public static JSON present the same facts.
- `qaContent` independently owns the Q&A page's heading, intro, SEO metadata,
  and an array of questions and answers with stable IDs suitable for deep links
  (`/qa#<question-id>`). Q&A content is **not duplicated** in the homepage.
- `app/_components/SiteChrome.tsx` renders the shared header/footer from the
  homepage chrome data; all informational pages reuse it.
- `app/page.tsx`, `app/qa/page.tsx`, and `app/about/page.tsx` only render canonical objects;
  the corresponding `app/api/agents/*/route.ts` handlers return those objects as JSON,
  without HTML, JSX, or duplicate text. Routes are static GET endpoints; no
  request parameters, user account access, database or agent-specific MCP logic.
- This is a **public, informational navigation API**, not the MCP tool/business
  API at `/api/mcp`. Never add sensitive or private data to public content.

### Public signal catalog API discovery for agents

`GET /api/agents/home` now includes
`homePageContent.agentNative.publicCatalogApi`. It describes the two existing
**public, read-only JSON endpoints** without creating proxy routes or executing
MCP tools:

| Endpoint (relative to Express)                            | Purpose                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| `GET /api/visitor/signals?category=architecture&limit=20` | Index of compact signal summaries, with optional `cursor` continuation |
| `GET /api/visitor/signals/{id}`                           | Full published signal record using an ID obtained from the index       |

The index accepts **one required category**, optional `limit` (1–50; default 20) and optional `cursor`. Its `signals` entries have `id`, `name`,
`summary`, `source`, `categories`, `architectureStyles`, `languages`,
and `frameworks`; `nextCursor` is null when no more rows are available.
The detail endpoint includes the problem, detection, possible remediation,
exceptions, applicability and optional source attribution.

Discovery also exposes the **backend origin boundary**: these paths belong to
the **separate Express API**, _not_ the Next.js website. The object contains
`connection.origin.configuredBaseUrl` (from the public
`NEXT_PUBLIC_API_BASE_URL` build configuration, or `null` if unset) and
`connection.origin.configurationVariable` so clients do not guess the
origin. A configured origin is **not** evidence that it is externally
reachable or currently serving published PostgreSQL records. Production
deployment of the backend is not confirmed by this discovery document.

These reads need **no authentication, MCP account, review session, or report**;
they are independent of the authenticated `/api/mcp` review workflow. This
is a machine-readable catalog _description_, not a new REST API or a way to
bypass MCP business rules. The static `/api/agents/home` response mirrors the
same `homePageContent` used by the homepage. Tests check both advertised
paths against `@iron-bro/api` canonical route constants.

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

### Filtering signals by category and area

The two MCP retrieval tools and the public catalog accept a single optional **category**
(problem type), a single optional **area** (review surface), and/or a curated `setId`.
At least one of these filters is required; intersections are supported. Every published
signal has exactly one primary category and one or more areas.

Canonical enumerations come from `signalConstraints.category.enum` (13 categories),
`signalConstraints.areas.items.enum` (23 areas), and the independent
`SignalCategoryCode` enum (three-letter category prefixes). Area choices include
`mcp`, `agent-skills`, `agent-context`, `prompts`, `rag`, `types`, and `cross-cutting`.
The latter can only appear on its own and indicates a genuinely area-independent signal.

```json
{
  "category": "ai-engineering",
  "area": "mcp",
  "size": 10
}
```

The response provides `pagination.totalMatches`, `pagination.hasMore` and the opaque
`pagination.nextCursor`. Keep **category, area, setId**, architecture styles and
project context identical when using a cursor; changing `size` is allowed.
The Free tier still requires a report for each delivered page.

If a candidate does not fit an existing category or area, the agent must suggest a
new taxonomy option to the human rather than forcing a misleading classification.
This PR does not auto-classify the existing Markdown corpus or apply a destructive
migration to a populated PostgreSQL database.

**Architecture applicability:** `architectureStyles` is a separate optional array on published signals, proposed signals, and signal queries. Suggested values include `agnostic`, `monolith`, `modular-monolith`, `microservices`, `microfrontends`, `serverless`, `event-driven`, and `other` (known but unlisted architecture). New values remain valid (suggestions, **not** a closed enum). Several styles may apply to one signal; when authoring a signal, use `agnostic` alone if genuinely style-independent. An omitted or empty signal style list means **unclassified**, not universal. A query can omit `architectureStyles` when unknown and must not use an empty filter array. Style filtering is separate from both category filtering and the existing six mandatory free-report technology facets.

**Database note:** Postgres stores `architecture_styles` as `text[]` (default empty) on both `signals` and `signal_proposals`. Existing deployments need a schema migration adding those columns and updating `signal_category` values. No migration is generated here because `shared/db/drizzle/migrations` contains no managed migration history and the runtime DB state is unknown.

**Migration boundary:** The original Markdown candidate catalog under `signals/` retains category-scoped IDs and folders such as `context`, `skills` and `mcp`. Those are historical **record locations**, not accepted values of the new runtime `signal_category` PostgreSQL ENUM. Do not rename identifiers or folders automatically. A later import/materialization step must map old metadata to `ai-engineering` and classify backend/database/cloud entries deliberately. Deployments that already created the old PostgreSQL ENUM need an explicit data-preserving enum migration before relying on the new taxonomy; no migration is generated in this scaffold PR.

These tools call the authenticated internal MCP business API; the backend provides DB-backed filtering, cursor pagination and exact match counts after OAuth/user provisioning is configured. The Next.js MCP host fails closed when authentication is unavailable. No extra HTTP endpoint is needed per tool.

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

## Hall of Fame — public opt-in contributors

The Next.js pages `/hall-of-fame` and `/hall-of-fame/[id]` display a leaderboard ordered by **published, profile-attributed signals** and the individual public signal contributions. They reuse the shared site chrome, public API client, React Query hooks and opt-in-only catalog endpoints on the separate Express backend. They do not start MCP sessions or expose internal `users.id` values. The URL uses a separate random `reporter_profiles.public_id`; only profiles with `show_on_leaderboard=true` and at least one published signal are eligible. Hiding a profile also hides its direct public detail endpoint. Content from legacy reporter JSONB and pending proposals is never inferred or counted. No fake reporter attribution is supplied by development mocks, so local mock mode shows the honest empty state until real data is available. The sitemap includes only live, opted-in public reporter IDs. Existing database installations need the reporter-profile schema migration before these endpoints become functional.
