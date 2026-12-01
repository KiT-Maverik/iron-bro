# Iron Bro Web

Minimal Next.js App Router application in the existing npm monorepo. The homepage is a placeholder. **No business features, OAuth, billing, database access, or signal reporting are implemented yet.**

## MCP transport

The remote MCP server is hosted **in this Next.js app** at `/api/mcp`, using `mcp-handler` v2 and MCP TypeScript SDK v2 (Streamable HTTP). A single HTTP endpoint implements MCP discovery and invocation, so **do not create separate REST endpoints for each tool**.

The route registers four tool names from the shared public contracts in `@art/contracts/mcp`:
`get_signals`, `get_signals_premium`, `report`, `add_signal`.

**This is a transport-only scaffold.** Every tool currently returns an MCP error `SERVICE_NOT_CONFIGURED` and does not read or change data. Do not return mock signals or successful fake reports. Before making the tools functional, implement OAuth/access checks, database authorization and atomic report updates on the server; always validate incoming tool requests via the strict runtime validators in contracts/DB. Never expose `@art/db/restricted` through a client-side import.

## Development

Use Node.js 22 or newer. Install dependencies in the **repository root**, because `frontend/*` is an npm workspace. Build DB and contracts before Next.js:

```sh
npm install
npm run -w @art/db app:build
npm run -w @art/contracts app:build
npm run -w @iron-bro/web app:start:dev
```

The website will be at `http://localhost:3000` and the MCP endpoint at `http://localhost:3000/api/mcp`.

For local verification, use the MCP Inspector (or another MCP Streamable HTTP client) to issue `tools/list`; it should enumerate the four placeholder tools. Any `tools/call` must produce an error until handlers are implemented. A direct browser GET is **not** a REST list of tools and may return an MCP transport response/error depending on protocol headers.

```sh
npx @modelcontextprotocol/inspector@latest --cli http://localhost:3000/api/mcp --transport http --method tools/list
```

For production, configure `/api/mcp` authentication and the OAuth protected-resource metadata endpoint; **never** turn the placeholder tools into working unauthenticated access to user data. Next.js can be deployed as a Vercel project with root directory `frontend/web`, with the monorepo dependencies installed during its build.

### Build and lockfile note

This scaffold is committed without an npm lockfile refresh because the connected repository editing environment cannot run `npm install`. **Before merging this PR**, run `npm install` from the repository root and commit the updated root `package-lock.json`; then run DB → contracts → web builds and a real MCP Inspector smoke test.
