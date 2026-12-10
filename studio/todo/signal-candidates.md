# Signal candidates — TODO

Unreviewed engineering-problem ideas for future Iron Bro signal curation. These are **not published signals or confirmed findings**. Before authoring a signal, check for duplicates and follow `studio/skills/signal-requirements.md` and `studio/skills/working-with-signals.md`.

## Redundant development-script aliases that preserve obsolete workflows

- [ ] **Investigate as a signal candidate.** Multiple package-manager scripts or compatibility aliases provide overlapping entry points, but some still invoke a legacy setup/build pipeline even though the project has a separate canonical dependency-build step.
  - **Example / motivation:** In `@iron-bro/web`, `app:start:dev → npm run dev → npm run deps:build && next dev` rebuilt shared packages after the developer had already run the root `app:build:dependencies` command (see PR #265).
  - **What to investigate:** Script call graphs in `package.json` files, workspace scripts, CI and IDE run configurations. Determine whether redundant aliases or obsolete wrappers cause duplicate builds, unnecessarily slow startup, inconsistent execution paths, or hidden maintenance costs.
  - **Potential consequences:** Extra work on every dev startup, more sources of truth for startup behavior, and surprising differences between otherwise equivalent commands.
  - **False positives / exceptions:** Aliases that are actively used as stable external entry points, intentionally perform different initialization, or are necessary for supported backward compatibility are not automatically a problem.
  - **Possible recommendation:** Prefer a documented canonical development command per workflow; remove unused compatibility aliases and ensure shared dependencies are rebuilt only when the chosen workflow requires it.
  - **Status:** Idea only; assess generality and deduplicate against existing catalog signals before implementation.
