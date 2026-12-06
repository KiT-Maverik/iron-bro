# Microsoft agent-skill signal candidates

Editorial staging for [Iron Bro PR #169](https://github.com/KiT-Maverik/iron-bro/pull/169). Source: [microsoft/skills pinned at `47eb3888eb42aef074fcb617931bf6e5934e45d9`](https://github.com/microsoft/skills/tree/47eb3888eb42aef074fcb617931bf6e5934e45d9).

- [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md): reproducible 215-file source inventory and honest coverage limitations.
- [SOURCE-REVIEW.json](SOURCE-REVIEW.json): structured snapshot, licensing, validation and status.
- [REVIEW.md](REVIEW.md): 16 candidate evidence mappings, overlaps, exceptions and checks.
- [publications.ts](publications.ts): eight source metadata records with canonical slugs and immutable SKILL URLs.
- [candidates/](candidates/): one problem per TypeScript file, type checked by declaration but not compiled here.
- [signal-set.ts](signal-set.ts): proposed Big Tech set, not registered.

**Not published:** cross-source semantic deduplication, acceptance, TypeScript compiler, full-source coverage, live registry and database import remain separate responsibilities. Do not merge this draft source PR without integration review.
