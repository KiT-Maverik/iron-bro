# Anthropic DB Curator handoff — canonical dedup blocked

All 18 `PublishedSignalSeed` source files are editorial inputs only. The tracked [manifest](./manifest.json) records **18 HOLD** outcomes. No `pending/` JSON is staged because the live canonical signal, publication and relationship records could not be checked. Existing `company-anthropic` memberships are only proposed.

Next: use the **local** DB Curator in read-only mode to generate `signals__deduplication`, inspect plausible matches with `get_entity`, reconcile publications and sets, finalize the manifest, stage **approved-only** strict operations in `pending/`, copy them to the operator's ignored queue without overwrites, then run `list_pending_changes` and `preview_changes`. `apply_changes` still requires separate explicit database authorization. Merge only after all HOLD and required CI checks are resolved.
