# GitHub Awesome Copilot — integration-reviewed source candidates

Original [github/awesome-copilot snapshot](https://github.com/github/awesome-copilot/tree/43a11657b19afaa96568f4736a14f80583b8f583). This repository includes community-contributed skills; inclusion alone does not establish official GitHub authorship or endorsement.

18 original candidates were assessed against the currently integrated GitHub-corpus signals. **9 NEW, 3 DUPLICATE, 6 ENRICH**: nine physically removed; retained source citations now point to earlier canonical signals. Nine remaining TS candidates use the current `recommendations` schema field.

- `REVIEW.md`: per-candidate editorial disposition and canonical mappings.
- `SOURCE-REVIEW.json` and `SOURCE-COVERAGE.md`: pinned source provenance and honest partial coverage (14 source skills examined, 21 previews, 453 path-only entries).
- `publications.ts`: 14 pinned community skill publications.
- `signal-set.ts`: unregistered community set proposal, pending separate approval; no company-github membership inferred.
- `curator-handoff/`: 47 reviewed source-local JSON operations and a decision manifest; these do not automatically populate the local MCP queue.

No PostgreSQL lookup/write, local curator preview or actual database migration occurred. Full TypeScript compiler and runtime Zod validation require an executable checkout with project dependencies and were not run here; static field, publication and relationship checks were completed.
