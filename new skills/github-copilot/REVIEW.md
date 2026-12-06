# GitHub Awesome Copilot — candidate staging review

Pinned SHA: `43a11657b19afaa96568f4736a14f80583b8f583`. **18 candidates, 14 version-pinned skill publications, 35/488 SKILL.md documents read.** All candidates provisional; not yet editorially accepted, deduplicated, published or imported. Hosting in this community collection is not GitHub endorsement.

## Individual candidates and source evidence

| Candidate | Direct source skills | Internal distinction | Integration decision |
|---|---|---|---|
| `agent-tool-authorization-entrusted-to-prompts` | `skills/agent-governance/SKILL.md`, `skills/agent-owasp-compliance/SKILL.md` | Trusted handler authorization boundary | HOLD pending selective catalog comparison |
| `untrusted-agent-context-allowed-to-rewrite-goals` | `skills/agent-owasp-compliance/SKILL.md`, `skills/agent-governance/SKILL.md` | Untrusted context promoted to instructions | HOLD pending selective catalog comparison |
| `delegated-agents-inherit-excessive-privileges` | `skills/agent-owasp-compliance/SKILL.md`, `skills/agent-governance/SKILL.md` | Delegation identity scope | HOLD pending selective catalog comparison |
| `agent-generated-code-runs-with-host-privileges` | `skills/agent-owasp-compliance/SKILL.md` | Generated-code runtime isolation | HOLD pending selective catalog comparison |
| `agent-approval-not-bound-to-exact-action` | `skills/verify-agent-action/SKILL.md`, `skills/agent-architecture/SKILL.md` | Exact action approval and replay binding | HOLD pending selective catalog comparison |
| `agent-checkpoints-omit-side-effect-state` | `skills/agent-architecture/SKILL.md` | Durable restart/side-effect reconciliation | HOLD pending selective catalog comparison |
| `agent-reports-success-without-verifying-effects` | `skills/agent-architecture/SKILL.md`, `skills/agentic-eval/SKILL.md` | Independent completion evidence | HOLD pending selective catalog comparison |
| `llm-evaluations-replace-model-with-deterministic-stub` | `skills/eval-driven-dev/SKILL.md` | Real-model quality evaluation | HOLD pending selective catalog comparison |
| `mcp-tool-launcher-uses-mutable-package-selector` | `skills/mcp-security-audit/SKILL.md`, `skills/agent-supply-chain/SKILL.md` | Mutable MCP dependency resolution | HOLD pending selective catalog comparison |
| `mcp-credentials-embedded-in-shareable-config` | `skills/mcp-security-audit/SKILL.md` | Leaked MCP configuration secrets | HOLD pending selective catalog comparison |
| `github-actions-untrusted-event-data-in-shell-script` | `skills/github-actions-hardening/SKILL.md` | Expression-to-shell injection | HOLD pending selective catalog comparison |
| `privileged-ci-executes-untrusted-build-artifacts` | `skills/github-actions-hardening/SKILL.md` | Low-to-high-trust artifact promotion | HOLD pending selective catalog comparison |
| `github-actions-token-granted-unused-write-scopes` | `skills/github-actions-hardening/SKILL.md` | CI token least privilege | HOLD pending selective catalog comparison |
| `network-mcp-server-omits-requester-authorization` | `skills/mcp-implementation-security-review/SKILL.md` | Network MCP client authentication | HOLD pending selective catalog comparison |
| `behavior-changes-lack-targeted-regression-assertions` | `skills/test-gap-audit/SKILL.md` | Behavior-level test assertions | HOLD pending selective catalog comparison |
| `published-docs-disagree-with-executable-behavior` | `skills/docs-sync-audit/SKILL.md` | Docs/runtime discrepancies | HOLD pending selective catalog comparison |
| `api-client-model-no-longer-matches-server-contract` | `skills/api-breaking-change-detector/SKILL.md` | Server/client contract drift | HOLD pending selective catalog comparison |
| `repeated-agent-failures-not-captured-as-enforceable-checks` | `skills/harness-engineering/SKILL.md` | Repeated known agent error without regression gate | HOLD pending selective catalog comparison |

## Review rules and omissions

All fields are independent instructions with applicability, causal risk, evidence collection, a scoped fix, verification and false-positive exceptions. No signal refers to another signal ID. Closely related security topics have different failure boundaries: tool dispatcher authorization, delegated identity, network endpoint authentication, external-action approval, generated code sandboxing, and CI authority. The CI injection, artifact promotion and unused write-scope signals likewise require distinct evidence.

The remaining 453 skills have **not** been content-reviewed. Do not interpret this PR as an exhaustive source extraction. Generic how-tos and product-specific tutorials were not promoted to signals merely because their filenames sounded relevant. Further individual licenses and reference documents must be checked before more candidate harvesting.

## Validation and handoff

- Generator checked all candidate slug uniqueness, mandatory substantive fields, pinned source file presence, unique publication slugs/URLs and candidate-to-publication resolution: PASS.
- Every candidate TypeScript file uses `satisfies PublishedSignalSeed`; publications.ts uses `satisfies PublicationSeed[]`. These declarations are not a compiler result.
- Full TypeScript compilation and runtime Zod/schema validation: **NOT RUN** (no executable checkout, dependency install or database runtime through the connected GitHub file API). Run the repository's actual typecheck and schema tests before accepting.
- Cross-source/catalog deduplication: **NOT RUN BY DESIGN**; integration reviewer should selectively compare compact index to Matt Pocock, already integrated sources and existing published signals. Record NEW / DUPLICATE / ENRICH / REJECT / HOLD separately for each candidate.
- No live registry, parent branch, other source folder, migration or DB content was modified. Do not merge this Draft PR until coverage and editorial review are complete.
