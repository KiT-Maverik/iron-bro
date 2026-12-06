# OpenAI skills — operator handoff

The second DB Curator agent should start with [operator instructions](../../../tools/db-curator/handoffs/openai/README.md) and [per-candidate review manifest](../../../tools/db-curator/handoffs/openai/manifest.json).

The isolated `tools/db-curator/handoffs/openai/pending/` directory holds 52 **provisional** schema-shaped operations for 14 source candidates, 10 publications and their 28 links. It is NOT the active MCP queue. All 14 decisions are HOLD until the local agent resolves canonical PostgreSQL duplicates and filters/remaps the proposed files. No database mutation is authorized here.

## Canonical source-level deduplication — current integration state

The original 14 independently extracted proposals were reconciled **within the integration PR only**. **13 source-local candidates remain**, while 1 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **51 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `mcp-tool-metadata-misrepresents-side-effects` → `mcp-tool-annotations-conflict-with-side-effects`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
