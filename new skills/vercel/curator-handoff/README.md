# Vercel source → local DB Curator

The operator's review-first drafts are at `tools/db-curator/handoffs/vercel/pending/` (128 JSON files). Start with [the operator instructions](../../../tools/db-curator/handoffs/vercel/README.md) and [the complete comparison manifest](../../../tools/db-curator/handoffs/vercel/manifest.json).

No operation was moved to active `tools/db-curator/pending/` or applied to PostgreSQL. All 39 source candidates remain HOLD pending canonical DB matching; the other agent decides NEW/DUPLICATE/ENRICH/REJECT and remaps only approved sources and `company-vercel` memberships.

## Canonical source-level deduplication — current integration state

The original 40 independently extracted proposals were reconciled **within the integration PR only**. **39 source-local candidates remain**, while 1 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **128 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `deployment-token-exposed-in-command-arguments` → `cli-exposes-credentials-in-arguments-logs-or-fixtures`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
