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

For every entry, independently checked in text: the agent can locate a target surface, collect confirmatory evidence, assess applicability and false positives, explain plausible concrete consequences, and implement and verify a bounded fix. Those checks are editorial review of candidate text, **not execution of an unfamiliar agent**. Required `summary`, `problem`, `consequences`, `detection`, `remediation` and `exceptions` are populated; all six technology facets and architecture styles are explicit arrays, empty where source scope is broad.

## Validation and remaining gates

- Source-scoped generator structural checks: 18 nonempty unique slugs, five required problem-analysis fields plus summary/name, categories and areas supplied, 5 publication records, every supporting-publication slug resolves, unique publication URLs, all provenance SHA strings match the pinned snapshot.
- Full repository `tsc`/schema runtime checks: **not run**. The connected GitHub workspace provides remote file/commit operations but no checked-out Iron Bro dependency installation or project TypeScript runtime. This must be run in CI/local checkout and reported separately; no compile-pass claim is made here.
- External/catalog semantic dedup: **not performed**, per PR boundary. Integration reviewer must decide NEW/DUPLICATE/ENRICH/REJECT/HOLD for each candidate after selective comparison, reconcile bibliography, and run actual TypeScript/schema checks before adoption.
