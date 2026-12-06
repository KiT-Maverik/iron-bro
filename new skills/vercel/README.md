# Vercel agent-skills candidate staging

Source: `vercel-labs/agent-skills` pinned to `5a37a6329fbad3666c3207392a6a7c0110e92efb` (not moving HEAD). This directory contains **36 unpublished TypeScript candidates**, their canonical source-publication metadata, a proposed community signal set, and reviewer notes. It is not wired to a production importer.

- `SOURCE-REVIEW.json` — observed and analyzed snapshot, honest editorial status and counts.
- `SOURCE-COVERAGE.md` — skill inventory, files inspected, licensing limitations and omissions.
- `publications.ts` — versioned links to the cited source SKILL.md files.
- `candidates/*.ts` and `candidates/index.ts` — independently worded candidate seeds and an isolated registry.
- `signal-set.ts` — unregistered manifest suggestion; no generated IDs or DB migrations.
- `REVIEW.md` — evidence map, overlap decisions and validation caveats.

The integration reviewer, not this source PR, compares candidates with existing signals and makes acceptance decisions. Do not import candidates or register the manifest before that review.
