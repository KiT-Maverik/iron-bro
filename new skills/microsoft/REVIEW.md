# Microsoft Skills — candidate editorial review (draft)

**Status:** 16 hypotheses editorially reviewed; 12 active NEW candidates, 1 DUPLICATE and 3 ENRICH cases. Live PostgreSQL matching and complete upstream source coverage remain separate. See [source inventory](SOURCE-COVERAGE.md). Exact upstream snapshot: `47eb3888eb42aef074fcb617931bf6e5934e45d9`.

## Candidate-to-evidence map

| Candidate | Why this is supported by inspected source |
| --- | --- |
| [`remote-mcp-server-accepts-unscoped-access-tokens`](candidates/remote-mcp-server-accepts-unscoped-access-tokens.ts) | MCP best practices: validate tokens intended for server; authorization must reach individual resources. |
| [`mcp-tool-annotations-used-as-access-control`](candidates/mcp-tool-annotations-used-as-access-control.ts) | MCP best practices: annotations are hints, not security guarantees. |
| [`mcp-list-tool-ignores-requested-page-boundaries`](candidates/mcp-list-tool-ignores-requested-page-boundaries.ts) | MCP best practices: honor limit, include has_more/next cursor/total count. |
| [`mcp-errors-omit-actionable-recovery-context`](candidates/mcp-errors-omit-actionable-recovery-context.ts) | MCP builder and reference: actionable agent error messages without internal error disclosure. |
| [`mcp-implementation-untested-through-agent-tool-use`](candidates/mcp-implementation-untested-through-agent-tool-use.ts) | MCP evaluation guide: multi-tool, verifiable, stable read-only task scenarios. |
| [`agent-side-effect-tools-execute-without-permission-gate`](candidates/agent-side-effect-tools-execute-without-permission-gate.ts) | Copilot SDK: onPermissionRequest and onPreToolUse approval decisions; MCP approval guidance. |
| [`static-byok-access-token-expires-without-session-renewal`](candidates/static-byok-access-token-expires-without-session-renewal.ts) | Copilot SDK: Azure BYOK bearer token expiry is not auto-refreshed between sessions. |
| [`long-running-agent-session-lacks-context-window-controls`](candidates/long-running-agent-session-lacks-context-window-controls.ts) | Copilot SDK: persistent/infinite sessions and auto-compaction thresholds. |
| [`agent-instance-roles-assigned-to-shared-blueprint`](candidates/agent-instance-roles-assigned-to-shared-blueprint.ts) | Entra Agent ID: distinct Agent Identity grants and per-agent token subject. |
| [`agent-token-sidecar-exposed-beyond-local-trust-boundary`](candidates/agent-token-sidecar-exposed-beyond-local-trust-boundary.ts) | Entra Agent ID sidecar references: local-only transport and unauthenticated app-token endpoint. |
| [`production-credential-chain-can-select-developer-identity`](candidates/production-credential-chain-can-select-developer-identity.ts) | Azure Identity and skill creator: restrict DefaultAzureCredential in production. |
| [`agent-skill-uses-incompatible-sdk-api`](candidates/agent-skill-uses-incompatible-sdk-api.ts) | Skill creator: verify SDK signature against installed version/current documentation. |
| [`agent-health-verdict-ignores-telemetry-coverage-gaps`](candidates/agent-health-verdict-ignores-telemetry-coverage-gaps.ts) | Observability health: freshness, sampling, scope, trace correlation and missing surfaces. |
| [`cosmos-document-replacement-lacks-concurrency-guard`](candidates/cosmos-document-replacement-lacks-concurrency-guard.ts) | Cosmos TS SDK: ETags and optimistic concurrency for version-dependent writes. |
| [`agent-evaluation-artifacts-contain-unredacted-sensitive-data`](candidates/agent-evaluation-artifacts-contain-unredacted-sensitive-data.ts) | M365 evaluator guardrails: do not expose raw prompts, retrieved data and sensitive logs. |
| [`agent-workflow-handoff-expands-authorized-investigation-scope`](candidates/agent-workflow-handoff-expands-authorized-investigation-scope.ts) | Observability health: handoff must preserve user scope, refusals and call budgets. |

Each record contains a problem-oriented title and slug, summary, causal mechanism and consequences, inspection/detection protocol, scoped remediation with verification, and real exceptions/false-positive tests. Individual `provenance.sourcePaths` point to precise pinned source filenames, including reference files when needed. `supportingPublications` use canonical-format slugs from `publications.ts`, each with a pinned **SKILL.md** URL. No reporter is attributed and no DB UUID, generated code or published signal registry is changed.

## Internal overlap requiring editorial attention

- `remote-mcp-server-accepts-unscoped-access-tokens` checks **server authentication/authorization**; `mcp-tool-annotations-used-as-access-control` checks **trust in descriptive metadata**; `agent-side-effect-tools-execute-without-permission-gate` checks **host-side permission before executing a tool**. If a real implementation has one common root cause, integrate as one canonical signal instead of three overlapping warnings.
- `mcp-list-tool-ignores-requested-page-boundaries` concerns data envelope/control; `long-running-agent-session-lacks-context-window-controls` concerns persistent session lifecycle. Large results can exacerbate the latter but a system can exhibit either independently.
- `agent-instance-roles-assigned-to-shared-blueprint` is identity/permission mapping; `agent-token-sidecar-exposed-beyond-local-trust-boundary` is token-broker network exposure. Both are Entra-specific and should not be generalised without evidence.
- `production-credential-chain-can-select-developer-identity` differs from `static-byok-access-token-expires-without-session-renewal`: which principal is selected versus renewing an already valid principal's token.
- `agent-health-verdict-ignores-telemetry-coverage-gaps` and `agent-workflow-handoff-expands-authorized-investigation-scope` cite the same operational skill but concern evidential truthfulness versus authorization scope, respectively.

## Verification and QA performed

- Static in-memory checks when assembling files: **16 distinct candidate slugs**, **8 distinct publication slugs and pinned URLs**, every candidate publication reference resolves to one of the eight typed publication seeds, and each candidate has all required plain-text investigation fields and six technology facets.
- Every candidate is authored with `satisfies PublishedSignalSeed`; publication metadata is authored with `satisfies readonly PublicationSeed[]`. **TypeScript compiler and runtime schema validation have not been executed**, because the connected GitHub editor does not furnish a local checkout with project dependencies. These are declarations, not proof of compiler success.
- The upstream `SKILL.md` files and six cited references were fetched at the exact pinned SHA. Source completeness is only 8 evidence-reviewed skills + 12 context-sampled skills out of 215; no exhaustive evidence audit is claimed.
- Per-candidate standalone/false-positive review was performed on the authored text. The final owner/editorial review should independently challenge the quality and source grounding of every case.

## Pending verification commands (local integration checkout)

```sh
npm install
npm run catalog:check-types
npm run code:format:check
```

If formatting changes are required, run Prettier only over `new skills/microsoft/`; never modify adjacent source folders. A final integration review should run source URL checks, publication referential validation, exact source passage verification and compact-index deduplication before accepting candidates. No database import or child-branch merge is authorized here.

## Deferred and rejected ideas

- No blanket signal for absence of a specific Azure reliability SKU, zone setting or multi-region deployment without an SLO and contextual failure evidence.
- No fixed mandated 10-scenario evaluation count; MCP evaluation adequacy depends on actual tool behavior.
- No generic SDK how-to, Azure authentication bootstrap tutorial, portal click-through or copied Microsoft license/source tree.
- No claims based on names or frontmatter of the 195 inventory-only SKILL files. Complete those reviews before signing off the source as exhausted.

## Compliance audit against studio/skills/writing-signal/SKILL.md (2026-12-06)

Second pass reviewed the entire authored text of each of the 16 candidates against the standalone, applicability, evidence, false-positive, consequence, remediation, taxonomy and attribution checks. It corrected an important problem-vs-process distinction: `agent-skill-uses-incompatible-sdk-api` now requires an independently reproducible package-version API incompatibility, not just an unverified reference. The MCP task-evaluation candidate now asks for observable, task-level coverage rather than a specific preferred testing framework. Detection of side-effect tool execution is provider-neutral rather than requiring the Copilot SDK specifically.

Previously overstated technology/architecture facets were removed when the failure mechanism applies across languages, agent hosts or architecture styles. In particular, Microsoft 365 evaluation artifacts are not exclusive to GitHub Copilot, Cosmos DB optimistic concurrency is not TypeScript-only, and security/observability problems are not inherently microservices-only. A GitHub Copilot facet remains for the explicitly Copilot SDK BYOK token-lifetime problem.

**Important outstanding issues (not waived by this audit):** 195 inventoried skills lack full content review; compiler/schema and repository-format checks are not yet run; independent editorial approval and cross-source/catalog deduplication remain pending. This audit does not upgrade the source coverage or acceptance status.

## Integration review — 2026-12-06

All 16 Microsoft candidates were checked internally and against the current integration branch's Matt Pocock, Anthropic, OpenAI, Vercel, Addy Osmani, Trail of Bits, Superpowers and Google source candidates. No other open child PR or live PostgreSQL was queried.

| Source candidate | Decision | Canonical slug | Rationale |
| --- | --- | --- | --- |
| `agent-evaluation-artifacts-contain-unredacted-sensitive-data` | NEW | `agent-evaluation-artifacts-contain-unredacted-sensitive-data` | Distinct engineering failure mode from integrated GitHub corpus |
| `agent-health-verdict-ignores-telemetry-coverage-gaps` | NEW | `agent-health-verdict-ignores-telemetry-coverage-gaps` | Distinct engineering failure mode from integrated GitHub corpus |
| `agent-instance-roles-assigned-to-shared-blueprint` | NEW | `agent-instance-roles-assigned-to-shared-blueprint` | Distinct engineering failure mode from integrated GitHub corpus |
| `agent-side-effect-tools-execute-without-permission-gate` | ENRICH | `agent-privileged-actions-bypass-trusted-approval-hooks` | Trusted authorization boundary and advisory annotations/approval bypass unified in Anthropic canonical |
| `agent-skill-uses-incompatible-sdk-api` | ENRICH | `framework-api-incompatible-with-installed-version` | Version-incompatible SDK skill instruction merged into existing dependency-version contract signal |
| `agent-token-sidecar-exposed-beyond-local-trust-boundary` | NEW | `agent-token-sidecar-exposed-beyond-local-trust-boundary` | Distinct engineering failure mode from integrated GitHub corpus |
| `agent-workflow-handoff-expands-authorized-investigation-scope` | NEW | `agent-workflow-handoff-expands-authorized-investigation-scope` | Distinct engineering failure mode from integrated GitHub corpus |
| `cosmos-document-replacement-lacks-concurrency-guard` | NEW | `cosmos-document-replacement-lacks-concurrency-guard` | Distinct engineering failure mode from integrated GitHub corpus |
| `long-running-agent-session-lacks-context-window-controls` | NEW | `long-running-agent-session-lacks-context-window-controls` | Distinct engineering failure mode from integrated GitHub corpus |
| `mcp-errors-omit-actionable-recovery-context` | NEW | `mcp-errors-omit-actionable-recovery-context` | Distinct engineering failure mode from integrated GitHub corpus |
| `mcp-implementation-untested-through-agent-tool-use` | NEW | `mcp-implementation-untested-through-agent-tool-use` | Distinct engineering failure mode from integrated GitHub corpus |
| `mcp-list-tool-ignores-requested-page-boundaries` | DUPLICATE | `mcp-collection-tool-has-no-bounded-continuation` | Same unbounded MCP collection pagination and continuation mechanism as Anthropic canonical |
| `mcp-tool-annotations-used-as-access-control` | ENRICH | `agent-privileged-actions-bypass-trusted-approval-hooks` | Trusted authorization boundary and advisory annotations/approval bypass unified in Anthropic canonical |
| `production-credential-chain-can-select-developer-identity` | NEW | `production-credential-chain-can-select-developer-identity` | Distinct engineering failure mode from integrated GitHub corpus |
| `remote-mcp-server-accepts-unscoped-access-tokens` | NEW | `remote-mcp-server-accepts-unscoped-access-tokens` | Distinct engineering failure mode from integrated GitHub corpus |
| `static-byok-access-token-expires-without-session-renewal` | NEW | `static-byok-access-token-expires-without-session-renewal` | Distinct engineering failure mode from integrated GitHub corpus |

The four removed source candidate files no longer appear in the staging index. Existing Anthropic trusted-action authorization and MCP-pagination, and Addy Osmani incompatible-version signals keep canonical identity and existing publications while Microsoft citations and company-microsoft memberships target them. Other near topics intentionally remain separate: MCP error guidance differs from inconsistent HTTP API response shape; missing telemetry coverage differs from user-visible failure alerting; a remote token audience check differs from a tool action approval; context compaction differs from an agent handoff losing task state. Source coverage is partial and compiler/runtime Zod checks were not executed without a local checkout. See curator-handoff/manifest.json.
