# Superpowers (obra) — draft signal candidates

Editorial candidate extraction from [obra/superpowers](https://github.com/obra/superpowers), pinned commit `22f0b463e7a5e579904dd6211a520321035526f7` of `main` on 2026-12-06. The upstream repository's `LICENSE` is MIT; the authored candidates are independent interpretations, not upstream endorsements.

- `candidates/*.ts`: 15 independent `PublishedSignalSeed` drafts with direct file-level provenance, not imported into the DB.
- `candidates/index.ts`: isolated ESM-only candidate registry and slugs.
- `publications.ts`: 11 `PublicationSeed` articles linking directly to pinned upstream SKILL.md documents.
- `signal-set.ts`: draft community Signal Set manifest; no live registration.
- `SOURCE-COVERAGE.md`: source file inventory, attribution, per-skill dispositions and coverage limitations.
- `SOURCE-REVIEW.json`: machine-readable actual snapshot and status.
- `REVIEW.md`: per-candidate evidence rationale, internal overlap, omissions, QA and integration handoff.

**Do not merge as a production catalog, migrate IDs, or mark candidates accepted automatically.** The parent integration reviewer owns cross-source semantic deduplication and final editorial decisions.
