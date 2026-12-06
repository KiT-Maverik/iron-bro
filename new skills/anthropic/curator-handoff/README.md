# Anthropic DB Curator — handoff index

The source of truth for editorial explanations is in `../candidates/*.ts`. The versioned, **provisional**, schema-shaped DB Curator operations are now in [`tools/db-curator/handoffs/anthropic/pending/`](../../../tools/db-curator/handoffs/anthropic/pending/). There are **83 proposed JSON operations**; zero are approved for copying into the real ignored MCP queue until the other agent completes live DB deduplication.

[Operator instructions](../../../tools/db-curator/handoffs/anthropic/README.md) · [Operator candidate manifest](../../../tools/db-curator/handoffs/anthropic/manifest.json) · [Source editorial manifest](./manifest.json)

Five candidates have explicit parent/historical-seed overlap notes. All 18 still require a PostgreSQL canonical lookup before deciding NEW/DUPLICATE/ENRICH/REJECT. The local agent must remap publication and company-set associations on duplicates and remove repeated inserts/links. No new signal sets are proposed: use `company-anthropic`.

These JSON files are portable input **drafts**, not a record of `preview_changes` or `apply_changes`. Production database mutations require separate owner authorization.
