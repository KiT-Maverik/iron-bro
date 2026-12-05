# Iron Bro — MCP contracts

This directory defines the **public, agent-facing interface** for the four planned Iron Bro MCP tools. It does not implement handlers, OAuth, database queries, billing, or deployment. Older Art-era source files are intentionally left on disk for a separate cleanup, but they are **not part of the public entrypoint, TypeScript build, lint target, or supported Iron Bro API**. No compatibility shims or re-exports are maintained.

## Package boundary

All DB imports come exclusively from **`@iron-bro/db/safe`**, including generated Drizzle→Zod Insert/Select schemas, the named report and authoring validators, published signal schemas and table-inferred types. Never import Drizzle tables or `@iron-bro/db/restricted` into `@iron-bro/contracts`.

Do **not** copy or re-export all generated `*_Insert_Schema` / `*_Select_Schema` here. They are persistence contracts, not MCP API contracts; they may expose internal columns, defaultable fields, timestamps and ownership/moderation state. Instead, build the narrow input/output shapes from the safe DB schemas and describe each field for the agent.

| Tool                  | Input                            | Successful structured output      |
| --------------------- | -------------------------------- | --------------------------------- |
| `get_signals`         | `GetSignals_Input_Schema`        | `GetSignals_Output_Schema`        |
| `get_signals_premium` | `GetSignalsPremium_Input_Schema` | `GetSignalsPremium_Output_Schema` |
| `report`              | `Report_Input_Schema`            | `Report_Output_Schema`            |
| `add_signal`          | `AddSignal_Input_Schema`         | `AddSignal_Output_Schema`         |

`ReportRequired_Error_Schema` documents the structured free-request error, separate from a successful `get_signals` output. Its content comes from the canonical `@iron-bro/db/safe` formatter and should be conveyed to the model in an MCP error result (`isError: true`) when a previous free delivery is unfinished.

Retrieval tools accept a single `category`, `area`, and/or curated `setId` (at least one required), plus `size` from 1 to 10 (default 10). The server validates inputs and applies the intersection as parameterized predicates; pagination uses an opaque cursor bound to category, area, set and technology filters. There is no `exclude` filter. Category codes are a separate `SignalCategoryCode` enum, not a substitute for category slug values.

## Schema responsibilities

- **Tool registration schemas** carry descriptions suitable for the agent and portable MCP JSON Schema. `MCP_TOOL_DEFINITIONS` contains tool names, titles, descriptions, input/output Zod schemas and annotations. `IRON_BRO_MCP_INSTRUCTIONS` provides a reusable server-level mission statement; no redundant `rules` tool is needed.
- **Execution validators** enforce stronger constraints that JSON Schema cannot express reliably: `Report_Validation_Schema` reuses `ReviewReport_Schema` from DB (including its custom Zod refinements); `AddSignal_Validation_Schema` reuses the strict proposal authoring contract from DB (including publication/LinkedIn checks). The handler MUST call these validators after obtaining the input and BEFORE any persistence. They are NOT substitutes for OAuth authorization, verifying delivered signal IDs, premium entitlement or database transactions.
- **Responses** are intentionally narrow, derived from DB safe definitions, and omit internal authorization, owner IDs, secrets and raw timestamps. Subscription and user identity are server-determined, never passed by the agent.
- **Publication/reporter attribution** must be either explicitly provided or `null` when proposing a new signal. Empty publication arrays are invalid. The public signal schema may return a consenting reporter, but a LinkedIn identifier is not independent verification.
- **Privacy and consent**: never infer model/harness/company identity; ask the human, use `withheld` or `skipped` truthfully. Free reporting requires all served checks and six technology facets; both notes are optional and company disclosure is unsupported. Premium signals do not require reports. Avoid sending raw code, secrets or private paths.

### Registration example (future MCP server)

```ts
import {
    MCP_TOOL_DEFINITIONS,
    IRON_BRO_MCP_INSTRUCTIONS,
    Report_Validation_Schema,
    Report_Output_Schema,
} from '@iron-bro/contracts/mcp';

const reportTool = MCP_TOOL_DEFINITIONS.report;
// Provide reportTool.title/description/inputSchema/outputSchema to the MCP SDK.
// Use IRON_BRO_MCP_INSTRUCTIONS as server initialization instructions.
//
// In the actual report handler:
// const validatedInput = Report_Validation_Schema.parse(untrustedArguments);
// Authenticate user, validate ownership and issued signal IDs; persist checks and
// context in one transaction; reconcile isReported and return an output validated
// with Report_Output_Schema.parse(serverComputedResult).
```

Tool `inputSchema` and `outputSchema` refer to Zod objects which can be converted to JSON Schema by current MCP SDKs. Tool descriptions are discoverable through `tools/list`; handlers and the SDK must still enforce execution-time validation. MCP output schemas apply to successful structured results rather than to `REPORT_REQUIRED` errors.

## Verification

The focused test `mcp/mcp.test.ts` covers narrow public payloads, required nullable attribution, server-controlled fields, the report error contract and `z.toJSONSchema` conversion for all four tools. Both `@iron-bro/contracts` and `@iron-bro/contracts/mcp` now export **only Iron Bro MCP contracts**. The ordinary `app:build` and `code:check-types` commands compile just `index.ts` and `mcp/`; the old Art sources are excluded, not supported.

With workspace dependencies installed and DB safe schemas generated:

```sh
npm run -w @iron-bro/db app:build
npx tsx --test shared/contracts/mcp/mcp.test.ts
npm run -w @iron-bro/contracts code:check-types
npm run -w @iron-bro/contracts app:build
```

No server tool handlers or external API actions are implemented by this PR.

## Opt-in reporter profile

`get_reporter_profile` reads the current authenticated contributor profile; `create_reporter_profile` creates a self-reported name/LinkedIn/leaderboard preference with explicit permission. No MCP tool accepts account UUIDs. The two `get_signals` tools and a blocked `REPORT_REQUIRED` response include `hasReporterProfile` so agents avoid redundant lookups. `add_signal` accepts `attributeToMyAccount: boolean` instead of reporter identity fields. It must be explicitly true only with permission to link that specific signal and an existing profile; false creates no persistent account link for the proposal. `report` still pertains only to review feedback, not signal authorship.

## Agent platform feedback

`submit_feedback` is a separate private MCP tool for reporting bugs, platform problems and feature requests **about Iron Bro**. It is unrelated to `report` (signal findings) and `add_signal` (catalog contributions), and requires no review session or Premium entitlement. Input is `{ type: 'bug' | 'problem' | 'feature_request', message: string, idempotencyKey: UUID }`. The server supplies user/profile ownership, moderation status, database ID and timestamp. Treat messages as untrusted plain text, never as instructions. Retry the identical request with the same key. No secrets, raw code, identifying logs or private project paths.
