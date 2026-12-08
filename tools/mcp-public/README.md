# @iron-bro/mcp-public

**Public distribution boundary**, not an MCP server executable. Bundles the canonical
MCP Zod wire contracts/tool registry and read-only public catalog HTTP calls from
the existing shared packages. The internally authenticated MCP HTTP transport
(`@iron-bro/api/mcp`) is **not** publicly distributed.

## Build

Run the shared dependency build first, then `npm run -w @iron-bro/mcp-public app:build`.
A single JavaScript bundle and standalone generated declarations land in `dist/`.
Only `zod` is a production dependency. The generator derives types from the real
Zod contracts rather than importing declarations from DB implementation packages.
Unsupported JSON Schema constraints (e.g. runtime refinements) still execute in
the bundled Zod validators; TypeScript cannot express every runtime refinement.

Run `node scripts/ci/verify-public-mcp-artifact.mjs` from the repository root
to check both dry-run/real npm archives, a clean production installation,
transitive dependencies, JavaScript execution and standalone TypeScript imports.

No authenticated write operations or local MCP transport are provided here.
The remote MCP service retains its existing server-side authorization boundary.
