# Anti-pattern knowledge contract (draft v0.1)

This is the **canonical authoring contract** for Markdown anti-pattern files. It records the decisions from the initial catalog discussion; it is not yet enforced by a validator. Existing short entries remain valid **legacy candidates** until progressively expanded.

## Identity and authoring metadata

- `id`: immutable category-scoped identifier, e.g. `CI-001`; matches filename and category directory.
- `legacyId`: earlier discussion identifier, e.g. `AP-010`; retain for traceability. Do not reassign either ID as a side effect of recategorization.
- `name`: human-readable title.
- `summary`: self-contained, concise description suitable for compact indexing and semantic deduplication (not mechanically truncated from the full description).
- `status`: `candidate`, `reviewed`, `accepted`, or `deprecated`. A populated file is **not** automatically reviewed.
- `origin`: `human-observed`, `agent-observed`, `ai-proposed`, `literature-derived`, or `human-suggested`. Origin is **not** proof.
- `categories`: cross-cutting review domains; primary category remains the folder.
- `applicability`: optional arrays for `languages`, `frameworks`, `runtimes`, `ecosystems`, `tooling`, and `agentEnvironments`. Use `agnostic` for a dimension-independent rule. Omit unknown dimensions; don't treat omission as universally applicable.
- `detectionMethods`: how a reviewer can investigate the issue (e.g. static-code-review, config-review, developer-interview).
- `relatedPatterns`: IDs of neighboring patterns; relations require editorial verification.
- `evidence`: citations or documented, consented observations. Keep unsupported claims out of this field.

## Full Markdown body

1. **Description** — full technical explanation.
2. **Problem** — concrete failure mechanism.
3. **Consequences** — plausible engineering effects.
4. **Detection** — reviewable signals and validation procedure; distinguish suspicion from a confirmed finding.
5. **Remediation** — proportionate corrective action.
6. **Exceptions** — legitimate use cases and false-positive avoidance.

Only the heading and fields with evidence-backed content should be populated during gradual expansion; use explicit TODO only for assigned editorial work, not invented examples. The frontmatter `summary` is the compact representation, while the document is the full representation.

## Indexes and generated delivery formats

Generate compact indexes, category indexes, full JSON, and specialized review prompts **from these canonical files** at build time. It is acceptable for generated category/skill bundles to repeat selected rules for self-contained agent delivery; avoid maintaining duplicate source specifications. Generated output is not an authoring source of truth.

## Dynamic feedback is NOT canonical content

Never store mutable `score`, `views`, `rank`, `detectedCount`, or rolling time-window counts in anti-pattern Markdown. Store review sessions and consented reports separately, including catalog/pattern version, exact served IDs, checked/not-checked status, evidence, human disposition (`accepted`, `deferred`, `low-impact`, `justified-exception`, `false-positive`, `unreviewed`) and separately verified `fixed` status. Aggregate all-time/10-day/year rankings from those events. Distinguish **served** from **actually checked** and avoid ranking solely by raw exposure. Reports are voluntary and subject to selection bias.

## Contribution policy (future skill)

Before proposing an entry, inspect the compact index, compare potentially similar **full** records, and choose new / extend / duplicate. Apply independent editorial review and check privacy. No unapproved uploads of repository details, identifying information, or confidential artifacts. The contributor's role, employer, or email must not be inferred or attached without appropriate consent.
