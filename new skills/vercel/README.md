# Vercel agent-skills candidate staging

Source: `vercel-labs/agent-skills` pinned to `5a37a6329fbad3666c3207392a6a7c0110e92efb` (not moving HEAD). This directory contains **39 unique unpublished TypeScript candidates**, their canonical source-publication metadata, membership proposals for the existing `company-vercel` signal set, and reviewer notes. It is not wired to a production importer.

- `SOURCE-REVIEW.json` — observed and analyzed snapshot, honest editorial status and counts.
- `SOURCE-COVERAGE.md` — skill inventory, files inspected, licensing limitations and omissions.
- `publications.ts` — versioned links to the cited source SKILL.md files.
- `candidates/*.ts` and `candidates/index.ts` — independently worded candidate seeds and an isolated registry.
- `signal-set.ts` — unregistered membership proposal for the existing `company-vercel` set; no new set, generated IDs or DB migrations.
- `REVIEW.md` — evidence map, overlap decisions and validation caveats.

The integration reviewer compared all 40 candidates with the 78 previously integrated candidates. The separate DB Curator agent will verify live canonical records and decide NEW/DUPLICATE/ENRICH/REJECT. Do not apply the provisional JSON drafts directly.

The second DB Curator agent's isolated review-only JSON collection is in `tools/db-curator/handoffs/vercel/`; it is **not** the live ignored MCP pending queue.

## After cross-source integration deduplication

Original source extraction produced **40** candidates; **39** source-local candidate files remain after confirmed duplicates were merged into earlier canonical signals. Their supporting publications and source-specific test-set memberships were preserved through canonical slug references. This source's tracked DB Curator handoff now contains only deduplicated signal insert proposals (not database-approved records).

See [the integration deduplication registry](../INTEGRATION-DEDUPLICATION.json) for the canonical mapping. The local PostgreSQL comparison remains separate.
