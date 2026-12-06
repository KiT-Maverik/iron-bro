# Anthropic source candidates: editorial handoff

These are independently worded **candidate signals**, not approved defects, published signals, or endorsements by Anthropic. Reviewed against pinned SHA `c82f95bc9d46711013adb11f692bcd915f559ce0` on 2026-12-06. Each candidate's `provenance.sourcePaths` records the actual source skill/reference files supporting its interpretation. Source publication URLs point directly to the versioned SKILL.md entrypoints.

## Candidate evidence map (18)

| Candidate slug | Direct pinned source paths | Decision |
| --- | --- | --- |
| `agent-skill-description-omits-invocation-context` | `skills/skill-creator/SKILL.md` | Candidate; cross-catalog decision pending |
| `agent-skill-references-required-but-not-discoverable` | `skills/skill-creator/SKILL.md` | Candidate; cross-catalog decision pending |
| `agent-skill-changed-without-representative-execution-tests` | `skills/skill-creator/SKILL.md`, `skills/skill-creator/references/schemas.md` | Candidate; cross-catalog decision pending |
| `agent-skill-benchmark-lacks-comparable-baseline` | `skills/skill-creator/SKILL.md` | Candidate; cross-catalog decision pending |
| `agent-evaluation-assertions-do-not-discriminate-failure` | `skills/skill-creator/SKILL.md`, `skills/skill-creator/references/schemas.md` | Candidate; cross-catalog decision pending |
| `mcp-tool-description-misrepresents-contract` | `skills/mcp-builder/SKILL.md`, `skills/mcp-builder/reference/mcp_best_practices.md`, `skills/mcp-builder/reference/node_mcp_server_v2.md` | Candidate; cross-catalog decision pending |
| `mcp-collection-tool-has-no-bounded-continuation` | `skills/mcp-builder/SKILL.md`, `skills/mcp-builder/reference/mcp_best_practices.md` | Candidate; cross-catalog decision pending |
| `mcp-response-truncation-breaks-page-boundaries` | `skills/mcp-builder/reference/node_mcp_server_v2.md`, `skills/mcp-builder/SKILL.md` | Candidate; cross-catalog decision pending |
| `mcp-tool-annotations-conflict-with-side-effects` | `skills/mcp-builder/reference/mcp_best_practices.md`, `skills/mcp-builder/reference/node_mcp_server_v2.md` | Candidate; cross-catalog decision pending |
| `mcp-tool-forwards-unvalidated-external-arguments` | `skills/mcp-builder/reference/mcp_best_practices.md`, `skills/mcp-builder/reference/node_mcp_server_v2.md` | Candidate; cross-catalog decision pending |
| `mcp-http-handler-reuses-stateful-server-across-requests` | `skills/mcp-builder/reference/node_mcp_server_v2.md`, `skills/mcp-builder/SKILL.md` | Candidate; cross-catalog decision pending |
| `mcp-structured-output-disagrees-with-declared-schema` | `skills/mcp-builder/reference/node_mcp_server_v2.md`, `skills/mcp-builder/SKILL.md` | Candidate; cross-catalog decision pending |
| `streamed-agent-tool-input-executes-before-complete-validation` | `skills/claude-api/SKILL.md`, `skills/claude-api/shared/tool-use-concepts.md` | Candidate; cross-catalog decision pending |
| `agent-loop-treats-interrupted-generation-as-success` | `skills/claude-api/SKILL.md`, `skills/claude-api/shared/tool-use-concepts.md` | Candidate; cross-catalog decision pending |
| `agent-privileged-actions-bypass-trusted-approval-hooks` | `skills/claude-api/shared/agent-design.md`, `skills/claude-api/shared/tool-use-concepts.md` | Candidate; cross-catalog decision pending |
| `agent-prompt-prefix-changes-on-every-turn` | `skills/claude-api/shared/prompt-caching.md`, `skills/claude-api/shared/agent-design.md` | Candidate; cross-catalog decision pending |
| `browser-test-selectors-invented-without-rendered-state-check` | `skills/webapp-testing/SKILL.md`, `skills/webapp-testing/examples/element_discovery.py` | Candidate; cross-catalog decision pending |
| `technical-document-assumes-undocumented-reader-context` | `skills/doc-coauthoring/SKILL.md` | Candidate; cross-catalog decision pending |

## Studio compliance review (2026-12-06)

The canonical rule is **one independently investigable engineering problem** per candidate. This review is a source-backed, field-by-field editorial inspection, **not** a claim that a separate unfamiliar coding-agent runtime executed all 18 signals. Real end-to-end agent evaluation remains an integration gate.

| Candidate | Specific source basis | Standalone applicability / false-positive / verification test |
| --- | --- | --- |
| `agent-skill-description-omits-invocation-context` | Skill Creator / Write the SKILL.md: the frontmatter description is the primary activation cue | Compare deployed description against positive and near-negative trigger prompts; verify activation, not prose taste |
| `agent-skill-references-required-but-not-discoverable` | Skill Creator / Progressive Disclosure: entrypoint must direct agents to relevant bundled references | Trace required paths and fresh-session reads; a missing optional illustration is not a defect |
| `agent-skill-changed-without-representative-execution-tests` | Skill Creator / Test Cases and Running and Evaluating: run task prompts against changed skill | Review real execution artifacts and success criteria; pure copyediting is lower risk |
| `agent-skill-benchmark-lacks-comparable-baseline` | Skill Creator / Spawn all runs: compare same prompt with skill and baseline together | Match fixtures, model, grader and run count; smoke tests without improvement claims are exempt |
| `agent-evaluation-assertions-do-not-discriminate-failure` | Skill Creator / Grade and Analyst Pass, evaluation schema: non-discriminating assertions can pass in both conditions | Feed a known-bad artifact and confirm assertions fail for the relevant task requirement |
| `mcp-tool-description-misrepresents-contract` | MCP Builder / Tool Naming and Design and v2 Names and Descriptions: model sees exposed descriptions | Compare exposed schema to handler and tool-selection traces; naming style alone is not a bug |
| `mcp-collection-tool-has-no-bounded-continuation` | MCP Builder / Pagination: return bounded items and continuation | Traverse a collection larger than one page; small fixed lists do not require cursors |
| `mcp-response-truncation-breaks-page-boundaries` | MCP Builder / TypeScript v2 Character Limit: reduce whole records rather than cutting serialized text | Force size cap and verify emitted records and next cursor describe the same page |
| `mcp-tool-annotations-conflict-with-side-effects` | MCP Builder / Tool Annotations: hints describe real handler behavior, not authorization | Trace mutating branches and test whether supposedly read-only calls write; conservative annotations allowed |
| `mcp-tool-forwards-unvalidated-external-arguments` | MCP Builder / Security and Input Validation: validate paths, URLs and arguments crossing privileged boundaries | Demonstrate a reachable privileged sink accepting unchecked caller input; an isolated authorized shell can differ |
| `mcp-http-handler-reuses-stateful-server-across-requests` | MCP Builder / TypeScript SDK v2 Server Factory: handler requires a fresh McpServer per HTTP request | Verify adapter and SDK lifecycle contract, then test overlapping calls; singleton-supporting adapters exempt |
| `mcp-structured-output-disagrees-with-declared-schema` | MCP Builder / TypeScript v2 Output: declared JSON schema requires matching structuredContent | Exercise every success branch and compare validated structured content against promised JSON representation |
| `streamed-agent-tool-input-executes-before-complete-validation` | Claude API / Eager Input Streaming: validate complete input and stop reason before invoking handlers | Inject partial JSON and max-token termination; never execute a truncated tool call |
| `agent-loop-treats-interrupted-generation-as-success` | Claude API / Tool Use Concepts: switch on stop_reason and handle pauses, refusals and limits | Simulate end-turn and interrupted turns, ensure incomplete work is not reported done |
| `agent-privileged-actions-bypass-trusted-approval-hooks` | Claude API / Agent Design Patterns: dedicated gated tools differ from unrestricted shell | Attempt protected operation via alternate permitted execution path in test sandbox |
| `agent-prompt-prefix-changes-on-every-turn` | Claude API / Prompt Caching: exact stable prefix matching and silent invalidators | Compare rendered prefix bytes and usage cache meters under equivalent warm calls |
| `browser-test-selectors-invented-without-rendered-state-check` | Webapp Testing / Reconnaissance Then Action and element-discovery example: inspect rendered controls | Reproduce under delayed hydration, verify locator target and resulting state; stable test IDs exempt |
| `technical-document-assumes-undocumented-reader-context` | Doc Co-Authoring / Reader Testing: evaluate comprehension with a fresh reader lacking drafting context | Give target audience the document alone and test concrete actions; legitimate expert prerequisites exempt |

### Findings and repairs

1. The draft set previously declared `type: 'prebuilt'`, which is absent from `signalSetTypeValues`. Corrected to the supported `ai-providers` type; the manifest remains unregistered.
2. Originally only five entrypoint `SKILL.md` publications were modeled, despite several candidates having specific independently citable references. Added six distinct version-pinned `PublicationSeed` records for those references and linked each affected candidate to its exact source document(s). All candidates still cite at least one original skill entrypoint.
3. The source evidence table previously listed file paths without a rationale. The per-candidate matrix above now identifies concrete source sections and an evidence/disproof check.
4. The TypeScript MCP HTTP factory lifecycle signal is scoped to the JavaScript/TypeScript SDK through its technology facet and a required adapter-version applicability check. The Playwright-specific browser-testing source is explicitly tagged with that tool; unrelated testing stacks are not claimed as source evidence.
5. A broad argument-validation candidate (`mcp-tool-forwards-unvalidated-external-arguments`) covers several privileged sinks. Its shared root mechanism is unvalidated agent-supplied input crossing a privileged boundary. **Editorial caution:** consider narrowing or splitting after canonical catalog dedup; do not accept it solely because multiple attack examples are named. Similarly, the technical-document candidate should be confirmed to meet the integration reviewer's code/agent-engineering scope.

### Acceptance boundaries

All candidates use descriptive problem-oriented names, causal consequences, inspectable detection, actionable recommendations with verification and explicit false-positive exceptions. Context-dependent failure, not a missing generic best-practice slogan, is the proposed report condition. No signal text depends on mutable signal IDs or another unpublished signal. Empty technology facets remain deliberate where the mechanism is host-/language-agnostic, rather than falsely narrowing applicability. `source: 'ai'` and `reporter: null` are retained. The current PR has no published-signal registration or import.

## Internal overlap decisions

- Skill tests, baselines and discriminating assertions are different failure mechanisms: no behavioral execution, no control comparison and meaningless pass criteria respectively. They may coexist in one project without implying three separate fixes are always needed.
- MCP collection traversal and response truncation are separate: the first lacks continuation capability; the second corrupts boundaries even when continuation already exists.
- MCP tool descriptions, annotations and output schemas govern different parts of a tool contract. A vague description does not imply faulty execution or a security breach.
- Eager streamed tool input validation is specifically about tool execution on partial/unvalidated arguments; agent stop-reason handling addresses the entire turn lifecycle.
- Broad command execution bypassing trusted approval is separate from MCP argument validation: a handler can validate its arguments yet remain overprivileged.
- Source-specific, version-sensitive claims about the MCP v2 HTTP factory are explicitly bounded to adapters requiring per-request instances.

## Omitted ideas

Visual polish, generated art, brand constraints, Office file-format details, internal newsletters, and generic exhortations to 'test more' were not converted into signals. Upstream docs contain vendor- and version-specific examples; no claim is made that those requirements universally apply to other MCP adapters, LLM APIs or hosts. No third-party copied source is committed.

## Five-question per-candidate acceptance pass

For every entry, independently checked in text: the agent can locate a target surface, collect confirmatory evidence, assess applicability and false positives, explain plausible concrete consequences, and implement and verify a bounded fix. Those checks are editorial review of candidate text, **not execution of an unfamiliar agent**. Required `summary`, `problem`, `consequences`, `detection`, `recommendations` and `exceptions` are populated; all six technology facets and architecture styles are explicit arrays, empty where source scope is broad.

## Validation and remaining gates

- Source-scoped generator structural checks: 18 nonempty unique slugs, five required problem-analysis fields plus summary/name, categories and areas supplied, 11 publication records, every supporting-publication slug resolves, unique publication URLs, all provenance SHA strings match the pinned snapshot.
- Full repository `tsc`/schema runtime checks: **not run**. The connected GitHub workspace provides remote file/commit operations but no checked-out Iron Bro dependency installation or project TypeScript runtime. This must be run in CI/local checkout and reported separately; no compile-pass claim is made here.
- External/catalog semantic dedup: **not performed**, per PR boundary. Integration reviewer must decide NEW/DUPLICATE/ENRICH/REJECT/HOLD for each candidate after selective comparison, reconcile bibliography, and run actual TypeScript/schema checks before adoption.

## Integration review (2026-12-06; unresolved canonical deduplication)

All 18 candidates were independently read against current SR-001–SR-014, the selected pinned Anthropic sources and the latest integration-parent materials. Each contains an investigable engineering hypothesis, evidence-oriented detection, conditional consequences, contextual recommendations and exceptions. The `remediation` property was renamed to the canonical `recommendations` property in all 18 candidate files without changing its substantive text. The existing 11 source-publication entries have pinned URLs; no source tree was copied into the child PR.

**Verified parent/seed overlap evidence (not a live DB verdict):** `agent-skill-description-omits-invocation-context` and Matt Pocock's `weak-skill-invocation-trigger` concern the same discovery-text routing mechanism. `agent-skill-references-required-but-not-discoverable` overlaps `hidden-mandatory-agent-instructions` and `orphaned-agent-context-pointer`, but its scope still needs canonical adjudication. `agent-evaluation-assertions-do-not-discriminate-failure` is related to `tautological-test` and `non-independent-test-oracle`, but a general nondiscriminating grader is not automatically identical to an oracle derived from actual output. `mcp-collection-tool-has-no-bounded-continuation` closely overlaps the older repository seed `unbounded-collection-api-response` (API-001), which addresses unbounded expanding list responses and missing pagination. The other candidates were compared against the 46 parent candidate titles and relevant mechanisms, without asserting live PostgreSQL uniqueness.

**Blocking gap:** The local DB Curator `query_entities` and `get_entity` tools are unavailable here. PostgreSQL's current canonical signal records, publication URL identities, existing signal-publication/set relations and deployed `recommendations` migration could not be inspected. GitHub source seeds are not a reliable substitute for the current live catalog. Accordingly every candidate is recorded as **HOLD**, not guessed NEW, DUPLICATE or ENRICH. See `curator-handoff/manifest.json` for 18 explicit decisions and possible canonical match slugs. There are **zero approved JSON operations**. A later owner-directed handoff placed 83 **provisional, not executable** JSON drafts in `tools/db-curator/handoffs/anthropic/pending/`. Copying these drafts into the active MCP queue before deduplication would be unsafe.

**Company attribution:** The source is the official `anthropics/skills` repository, and the already defined `company-anthropic` signal set has type `ai-providers`. Propose memberships in this existing set, not a new Anthropic set. `SOURCE-ATTRIBUTION.json` contains the proposal and original pinned provenance.

**Verification boundary:** TypeScript and runtime Zod tests were not run (no local project checkout/dependencies). Before these edits, GitHub reported no check runs or commit statuses on this PR head. The actual ignored MCP pending queue was not populated; `list_pending_changes`, `preview_changes` and `apply_changes` were not invoked; no database changes or migrations were made. **Do not merge PR #162 while these HOLD and required verification gates remain.**


## DB Curator handoff delegated to another agent

A separate local agent will reconcile the candidates with live PostgreSQL through MCP tools. Following the owner's instruction, staged **83 provisional JSON files** under `tools/db-curator/handoffs/anthropic/pending/`: 18 candidate `signals/insert`, 11 `publications/insert`, 36 `signal_publications/insert`, and 18 `signal_set_members/insert`. This is **not** the active `tools/db-curator/pending/` queue and does **not** assert all 18 are novel. The [operator notes](../../tools/db-curator/handoffs/anthropic/README.md) and [manifest](../../tools/db-curator/handoffs/anthropic/manifest.json) explain suspected overlaps and the required NEW/DUPLICATE/ENRICH/REJECT decisions. No `apply_changes`, no preview and no DB write took place.

## Integration-level confirmed duplicates — resolution

The earlier source-extraction review table documents **18 original proposed ideas**. It is historical context, not the active candidate registry. Following semantic comparison with previously integrated candidate files, **1 duplicates were physically removed** from this source; **17 unique candidate files remain**. Canonical source records now include their supporting publication slugs, and the source's test-set manifest retains membership under the surviving slug.

- `agent-skill-description-omits-invocation-context` → [`weak-skill-invocation-trigger`](../metapokok/candidates/weak-skill-invocation-trigger.ts). Original file deleted; source publications transferred and test-set membership points to retained canonical.

The source-local DB Curator draft `pending/signals/insert` entries for the removed slugs have been deleted; publication and existing-set association JSON is remapped to canonical slugs. No live PostgreSQL read or write occurred. Full resolver map: `new skills/INTEGRATION-DEDUPLICATION.json`.
