# Agent skill source review registry

`repository-reviews.json` records **the exact upstream Git commit** used to derive Iron Bro candidate signals. It is the central registry for all agent-skill repositories reviewed for the project.

For **every new source repository**, before reading its skills:

1. Verify the actual GitHub owner and repository and read its `default_branch` (often `main`, not `master`).
2. Record `lastObservedHeadSha` and UTC date (`lastHeadCheckedAt`) from the branch endpoint.
3. Pin `analysisSnapshotSha` when extracting candidates and store the source links at that SHA. **Never silently analyze an unfixed moving branch.**
4. Record the coverage, number of candidates, the related PR and truthful stage (`candidates-extracted` is not editorially approved).
5. On a revisit, fetch the latest HEAD. Compare it against the pinned analyzed snapshot, and review *only changed upstream materials* as needed; do not overwrite the old reviewed snapshot without an actual new pass.
6. Before merging source-extraction PRs, delete any verbatim upstream skill snapshots from the PR branch. Retain provenance URLs and the commit SHA so signal instructions can be enriched later without republishing the source repository.

This registry makes no claim that source guidance is error-free, that its candidates are unique within Iron Bro, or that third-party skill licensing is uniform. Verify each repo's **and each skill's** license before copying material. Do not use the repository popularity count as evidence of signal correctness.

Current stage: only `mattpocock/skills` has candidate extraction recorded. Anthropic and other repositories are research leads, not source reviews yet.
