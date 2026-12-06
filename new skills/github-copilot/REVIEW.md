# GitHub Awesome Copilot — candidate staging review

Pinned SHA: `43a11657b19afaa96568f4736a14f80583b8f583`. **18 candidates, 14 version-pinned skill publications, 14 candidate-source SKILL.md files examined, 21 additional previews, 453 filename-only entries.** All 18 extracted candidate hypotheses have been integration-reviewed; 9 remain as independent NEW signals, and 9 were physically consolidated with earlier canonical candidates. No database import occurred. Hosting in this community collection is not GitHub endorsement.

## Individual candidates and source evidence

| Candidate | Direct source skills | Internal distinction | Integration decision |
|---|---|---|---|
| `agent-tool-authorization-entrusted-to-prompts` | `skills/agent-governance/SKILL.md`, `skills/agent-owasp-compliance/SKILL.md` | Trusted handler authorization boundary | DUPLICATE → `agent-privileged-actions-bypass-trusted-approval-hooks` |
| `untrusted-agent-context-allowed-to-rewrite-goals` | `skills/agent-owasp-compliance/SKILL.md`, `skills/agent-governance/SKILL.md` | Untrusted context promoted to instructions | ENRICH → `agent-executes-instructions-from-untrusted-observations` |
| `delegated-agents-inherit-excessive-privileges` | `skills/agent-owasp-compliance/SKILL.md`, `skills/agent-governance/SKILL.md` | Delegation identity scope | ENRICH → `agent-workflow-handoff-expands-authorized-investigation-scope` |
| `agent-generated-code-runs-with-host-privileges` | `skills/agent-owasp-compliance/SKILL.md` | Generated-code runtime isolation | NEW |
| `agent-approval-not-bound-to-exact-action` | `skills/verify-agent-action/SKILL.md`, `skills/agent-architecture/SKILL.md` | Exact action approval and replay binding | NEW |
| `agent-checkpoints-omit-side-effect-state` | `skills/agent-architecture/SKILL.md` | Durable restart/side-effect reconciliation | NEW |
| `agent-reports-success-without-verifying-effects` | `skills/agent-architecture/SKILL.md`, `skills/agentic-eval/SKILL.md` | Independent completion evidence | ENRICH → `agent-completion-claims-lack-current-verification-evidence` |
| `llm-evaluations-replace-model-with-deterministic-stub` | `skills/eval-driven-dev/SKILL.md` | Real-model quality evaluation | NEW |
| `mcp-tool-launcher-uses-mutable-package-selector` | `skills/mcp-security-audit/SKILL.md`, `skills/agent-supply-chain/SKILL.md` | Mutable MCP dependency resolution | NEW |
| `mcp-credentials-embedded-in-shareable-config` | `skills/mcp-security-audit/SKILL.md` | Leaked MCP configuration secrets | ENRICH → `cli-exposes-credentials-in-arguments-logs-or-fixtures` |
| `github-actions-untrusted-event-data-in-shell-script` | `skills/github-actions-hardening/SKILL.md` | Expression-to-shell injection | NEW |
| `privileged-ci-executes-untrusted-build-artifacts` | `skills/github-actions-hardening/SKILL.md` | Low-to-high-trust artifact promotion | NEW |
| `github-actions-token-granted-unused-write-scopes` | `skills/github-actions-hardening/SKILL.md` | CI token least privilege | NEW |
| `network-mcp-server-omits-requester-authorization` | `skills/mcp-implementation-security-review/SKILL.md` | Network MCP client authentication | ENRICH → `remote-mcp-server-accepts-unscoped-access-tokens` |
| `behavior-changes-lack-targeted-regression-assertions` | `skills/test-gap-audit/SKILL.md` | Behavior-level test assertions | NEW |
| `published-docs-disagree-with-executable-behavior` | `skills/docs-sync-audit/SKILL.md` | Docs/runtime discrepancies | ENRICH → `domain-documentation-implementation-drift` |
| `api-client-model-no-longer-matches-server-contract` | `skills/api-breaking-change-detector/SKILL.md` | Server/client contract drift | DUPLICATE → `breaking-api-change-without-consumer-migration` |
| `repeated-agent-failures-not-captured-as-enforceable-checks` | `skills/harness-engineering/SKILL.md` | Repeated known agent error without regression gate | DUPLICATE → `missing-automated-quality-guardrails` |

## Review rules and omissions

All fields are independent instructions with applicability, causal risk, evidence collection, a scoped fix, verification and false-positive exceptions. No signal refers to another signal ID. Closely related security topics have different failure boundaries: tool dispatcher authorization, delegated identity, network endpoint authentication, external-action approval, generated code sandboxing, and CI authority. The CI injection, artifact promotion and unused write-scope signals likewise require distinct evidence.

The remaining 474 skills have **not** been fully content-reviewed: 21 preliminary previews and 453 filename-only entries. Do not interpret this PR as an exhaustive source extraction. Generic how-tos and product-specific tutorials were not promoted to signals merely because their filenames sounded relevant. Further individual licenses and reference documents must be checked before more candidate harvesting.

## Studio authoring contract audit — 2026-12-06

Audited the 18 staged candidates against `studio/skills/writing-signal/SKILL.md` in integration PR #160. These are conditional problems, not preconfirmed defects or approved catalog records.

| Check | Result | Notes |
|---|---|---|
| One observable problem per candidate | Pass in source-scoped review | 18 distinct proposed failure mechanisms; semantic cross-catalog dedup is pending |
| Standalone applicability, evidence and false positives | Pass on document inspection | Each has project-specific inspection steps, conditional risks, exclusions and verification; not proven against arbitrary agent execution |
| Correct category, area, facets | Corrected | Removed four unjustified Copilot-only facets, one Python runtime/language restriction and C#/ASP.NET-only restrictions from general signals |
| Publication mapping, attribution | Pass structurally | 14 unique pinned original SKILL.md URLs, all used publication slugs resolve, source=ai and reporter=null |
| Source path precision | Corrected | Removed unrelated agent-architecture and GitHub Actions reference paths from candidate provenance |
| Copyright and provenance | Partial | Root MIT and 14 cited frontmatter notices examined. Contributor-specific permission/attribution review remains |
| Source inventory coverage | Incomplete | 14 source-skill evidence examinations, 21 previews, 453 inventory-only files |
| TypeScript compiler and runtime Zod parse | Not run | GitHub file API does not provide an executable workspace; stock `db-migrations/tsconfig.json` does not include this staging folder |
| Cross-catalog dedup, importer and DB | Not done by design | No cross-source modifications, publication import or DB writes |

All signal text remains independent of source documents and other signal IDs. Distinguish tool authorization, delegation permissions, network MCP auth, untrusted prompt context, human approval binding, agent checkpoint effects, and post-action verification as separate inspectable boundaries. Related GitHub Actions signals separately concern script interpolation, privileged artifacts, and excess token scopes.

**Blockers:** (1) 474 not-fully-reviewed SKILL.md files plus associated references must be evaluated or explicitly scoped out with defensible reasons; (2) execute TypeScript checking and runtime authoring/publication schema parsing against the staging folder; (3) cross-source/catalog classification NEW/DUPLICATE/ENRICH/REJECT/HOLD and licensing reconciliation belong to the integration reviewer. Do not mark the draft ready or merge until these are resolved.

### Targeted validation commands once a checkout is available

Run `npm run -w @iron-bro/db generate:safe-schemas`; then configure a temporary tsconfig that includes `new skills/github-copilot/**/*.ts` and the required DB type dependencies, and run `tsc --noEmit -p <temporary-tsconfig>`. Parse every candidate with `SignalAuthoring_Schema`, and each publication with `PublicationSeed_Schema`; verify unique slugs/URLs and publication reference resolution. **No such compiler/schema check has yet passed.**

## Validation and handoff

- Generator checked all candidate slug uniqueness, mandatory substantive fields, pinned source file presence, unique publication slugs/URLs and candidate-to-publication resolution: PASS.
- Every candidate TypeScript file uses `satisfies PublishedSignalSeed`; publications.ts uses `satisfies PublicationSeed[]`. These declarations are not a compiler result.
- Full TypeScript compilation and runtime Zod/schema validation: **NOT RUN** (no executable checkout, dependency install or database runtime through the connected GitHub file API). Run the repository's actual typecheck and schema tests before accepting.
- Cross-source/catalog deduplication: **NOT RUN BY DESIGN**; integration reviewer should selectively compare compact index to Matt Pocock, already integrated sources and existing published signals. Record NEW / DUPLICATE / ENRICH / REJECT / HOLD separately for each candidate.
- No live registry, parent branch, other source folder, migration or DB content was modified. Do not merge this Draft PR until coverage and editorial review are complete.

## Final integration review — 2026-12-06

Compared all 18 source candidates internally and against currently merged source candidates in integration #160 (Matt Pocock, Anthropic, OpenAI, Vercel, Addy Osmani, Trail of Bits, Superpowers, Google and Microsoft). PostgreSQL and other unmerged child PRs were not accessed. The authoring contract is `recommendations`, not legacy `remediation`.

| Extracted source candidate | Decision | Canonical signal | Reason |
| --- | --- | --- | --- |
| `agent-approval-not-bound-to-exact-action` | NEW | `agent-approval-not-bound-to-exact-action` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `agent-checkpoints-omit-side-effect-state` | NEW | `agent-checkpoints-omit-side-effect-state` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `agent-generated-code-runs-with-host-privileges` | NEW | `agent-generated-code-runs-with-host-privileges` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `agent-reports-success-without-verifying-effects` | ENRICH | `agent-completion-claims-lack-current-verification-evidence` | Same unsupported completion claim; canonical detection now covers externally accepted but not completed effects. |
| `agent-tool-authorization-entrusted-to-prompts` | DUPLICATE | `agent-privileged-actions-bypass-trusted-approval-hooks` | Same missing trusted executor authorization, already covering advisory prompts and metadata. |
| `api-client-model-no-longer-matches-server-contract` | DUPLICATE | `breaking-api-change-without-consumer-migration` | A changed provider contract without compatible active consumer migration, including client DTO drift. |
| `behavior-changes-lack-targeted-regression-assertions` | NEW | `behavior-changes-lack-targeted-regression-assertions` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `delegated-agents-inherit-excessive-privileges` | ENRICH | `agent-workflow-handoff-expands-authorized-investigation-scope` | Unscoped delegation widens authorized resource/tool access; canonical now includes inherited shared credentials. |
| `github-actions-token-granted-unused-write-scopes` | NEW | `github-actions-token-granted-unused-write-scopes` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `github-actions-untrusted-event-data-in-shell-script` | NEW | `github-actions-untrusted-event-data-in-shell-script` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `llm-evaluations-replace-model-with-deterministic-stub` | NEW | `llm-evaluations-replace-model-with-deterministic-stub` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `mcp-credentials-embedded-in-shareable-config` | ENRICH | `cli-exposes-credentials-in-arguments-logs-or-fixtures` | Same credential exposure via copied config, launcher arguments or logs; canonical now includes shareable MCP definitions. |
| `mcp-tool-launcher-uses-mutable-package-selector` | NEW | `mcp-tool-launcher-uses-mutable-package-selector` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `network-mcp-server-omits-requester-authorization` | ENRICH | `remote-mcp-server-accepts-unscoped-access-tokens` | Same remote MCP requester and resource authorization boundary; canonical now covers missing auth and forged session identifiers. |
| `privileged-ci-executes-untrusted-build-artifacts` | NEW | `privileged-ci-executes-untrusted-build-artifacts` | Distinct failure mechanism; no corresponding canonical in current integrated GitHub source corpus. |
| `published-docs-disagree-with-executable-behavior` | ENRICH | `domain-documentation-implementation-drift` | Same live-documentation and implementation contradiction; canonical now covers CLI, API, configuration and domain claims. |
| `repeated-agent-failures-not-captured-as-enforceable-checks` | DUPLICATE | `missing-automated-quality-guardrails` | Same recurring, objectively checkable violations not enforced by executable project gates. |
| `untrusted-agent-context-allowed-to-rewrite-goals` | ENRICH | `agent-executes-instructions-from-untrusted-observations` | Same promotion of lower-trust source content into authoritative agent instructions, including persistent memory. |

Community provenance is preserved for all 14 version-pinned source publications. Because hosting a community-submitted skill in `github/awesome-copilot` does not prove corporate authorship or endorsement, no company-github membership is created. A `community`-typed set is proposed but explicitly unapproved; its 18 canonical membership proposals are documented without staging invalid set association operations. Source-only how-to and unreviewed skills remain beyond the partial extracted review.

**Deliberately distinct:** executing AI-generated code with unsandboxed host privileges is not simply interpolating AI text into a shell command; action approval bound to exact parameters is not the same as an absent trusted permission gate; a durable side-effect checkpoint differs from retry safety of a stateless tool; model-stub unit tests differ from claims of real model quality; GitHub expression-to-shell injection differs from AI-output shell evaluation; untrusted artifacts executed by privileged CI differ from a read-only AI reviewer of fork content.

No complete 488-skill audit or full project TypeScript/Zod runtime execution was performed. The source-local JSON queue is reviewed staging only, not live DB mutations or a local MCP preview. See `curator-handoff/manifest.json`.
