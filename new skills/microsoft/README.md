# Microsoft agent-skill signal candidates — reviewed

Editorial staging for [Iron Bro PR #169](https://github.com/KiT-Maverik/iron-bro/pull/169). Original source: [microsoft/skills at pinned commit `47eb3888eb42aef074fcb617931bf6e5934e45d9`](https://github.com/microsoft/skills/tree/47eb3888eb42aef074fcb617931bf6e5934e45d9).

**Integration result:** 16 source candidates reviewed; 12 active NEW candidates, 1 DUPLICATE removed, 3 ENRICH candidates merged into existing canonical signals. Canonical GitHub-corpus dedup is complete; live PostgreSQL dedup belongs to the local DB Curator agent.

- [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md): reproducible 215-skill source inventory and explicitly incomplete content coverage (195 inventory-only).
- [SOURCE-REVIEW.json](SOURCE-REVIEW.json): source snapshot, licensing evidence, editorial status and validation limitations.
- [REVIEW.md](REVIEW.md): all 16 original candidate evidence mappings and final canonical decisions.
- [publications.ts](publications.ts): eight pinned source publication records.
- [candidates/](candidates/): 12 independently investigable TypeScript signal seeds using `recommendations`.
- [signal-set.ts](signal-set.ts): reviewed company-microsoft membership proposals against the **existing** canonical company set, not a new registry insertion.
- [curator-handoff/](curator-handoff/): decision manifest plus 52 validated-shape, source-local JSON staging operations. This is not the local MCP queue.

No PostgreSQL mutations, local pending transfers, MCP preview or apply were performed. The TypeScript compiler and runtime Zod validation were unavailable without a cloned checkout and dependencies; static queue/relationship checks were performed. The source extraction was focused, not an exhaustive audit of the 215 upstream skills.
