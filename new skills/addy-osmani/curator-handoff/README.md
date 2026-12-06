# Addy Osmani editorial handoff

Source candidate files remain in `new skills/addy-osmani/candidates/`. The **79 provisional JSON operations** for the local DB Curator agent are grouped under `tools/db-curator/handoffs/addy-osmani/pending/` — outside the active MCP queue. Read `tools/db-curator/handoffs/addy-osmani/README.md` and `tools/db-curator/handoffs/addy-osmani/manifest.json` for per-signal canonical hints and required dedup.

All 19 candidates remain HOLD until database matching. The proposed Legends set is not yet registered, so there are no set/membership inserts. No DB changes were made.

## Canonical source-level deduplication — current integration state

The original 24 independently extracted proposals were reconciled **within the integration PR only**. **19 source-local candidates remain**, while 5 confirmed duplicate(s) were removed and their publications transferred to earlier canonical source files. This handoff now contains **79 provisional JSON operations**. The remaining association JSON uses canonical signal slugs and preserves company-test-set links; Addy Osmani's unregistered Legends membership remains a proposal in `new skills/addy-osmani/signal-set.ts`.

- `bug-fix-omits-failing-reproduction` → `unreproduced-regression-fix`.
- `agent-session-resumed-with-stale-task-state` → `lossy-agent-handoff`.
- `tests-assert-mock-calls-instead-of-outcomes` → `internal-collaborator-mocking`.
- `documented-quality-bar-not-executed-in-ci` → `missing-automated-quality-guardrails`.
- `interactive-controls-not-keyboard-operable` → `clickable-nonsemantic-element-without-keyboard-operation`.

For definitive IDs and link targets, use `new skills/INTEGRATION-DEDUPLICATION.json`. This directory is **not** the active MCP queue. Live PostgreSQL deduplication and all DB writes are separate tasks.
