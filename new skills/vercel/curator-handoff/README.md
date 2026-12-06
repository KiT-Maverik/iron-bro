# Vercel source → local DB Curator

The operator's review-first drafts are at `tools/db-curator/handoffs/vercel/pending/` (129 JSON files). Start with [the operator instructions](../../../tools/db-curator/handoffs/vercel/README.md) and [the complete comparison manifest](../../../tools/db-curator/handoffs/vercel/manifest.json).

No operation was moved to active `tools/db-curator/pending/` or applied to PostgreSQL. All 40 source candidates remain HOLD pending canonical DB matching; the other agent decides NEW/DUPLICATE/ENRICH/REJECT and remaps only approved sources and `company-vercel` memberships.
