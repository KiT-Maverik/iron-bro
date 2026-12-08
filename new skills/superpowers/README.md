# Superpowers (obra) — draft signal candidates

Editorial candidate extraction from [obra/superpowers](https://github.com/obra/superpowers), pinned commit `22f0b463e7a5e579904dd6211a520321035526f7` of `main` on 2026-12-06. The upstream repository's `LICENSE` is MIT; the authored candidates are independent interpretations, not upstream endorsements.

- `candidates/*.ts`: 7 source-unique `PublishedSignalSeed` drafts with direct file-level provenance, not imported into the DB.
- `candidates/index.ts`: isolated ESM-only candidate registry and slugs.
- `publications.ts`: 11 `PublicationSeed` articles linking directly to pinned upstream SKILL.md documents.
- `signal-set.ts`: unregistered community Signal Set membership proposal with six cross-source canonical members; no live registration.
- `SOURCE-COVERAGE.md`: source file inventory, attribution, per-skill dispositions and coverage limitations.
- `SOURCE-REVIEW.json`: machine-readable actual snapshot and status.
- `REVIEW.md`: per-candidate evidence rationale, internal overlap, omissions, QA and integration handoff.

**Source-level integration review completed:** 15 extracted → 8 confirmed duplicate removals → 7 source-local signal files. Eight discarded source candidates contribute publications and membership through six earlier canonical signals. No production catalog registration, migrations, DB writes or author endorsement; see `SOURCE-ATTRIBUTION.json` and `tools/db-curator/handoffs/superpowers/`.
