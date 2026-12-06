import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Reviewed membership proposal in the existing canonical company-microsoft set. */
export const microsoftCompanySetMembershipDraft = {
  setSlug: 'company-microsoft',
  type: 'big-tech' satisfies SignalSetType,
  editorialStatus: 'integration-reviewed' as const,
  sourceRepository: 'microsoft/skills',
  sourceCommit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
  candidateSlugs: [
  "agent-evaluation-artifacts-contain-unredacted-sensitive-data",
  "agent-health-verdict-ignores-telemetry-coverage-gaps",
  "agent-instance-roles-assigned-to-shared-blueprint",
  "agent-token-sidecar-exposed-beyond-local-trust-boundary",
  "agent-workflow-handoff-expands-authorized-investigation-scope",
  "cosmos-document-replacement-lacks-concurrency-guard",
  "long-running-agent-session-lacks-context-window-controls",
  "mcp-errors-omit-actionable-recovery-context",
  "mcp-implementation-untested-through-agent-tool-use",
  "production-credential-chain-can-select-developer-identity",
  "remote-mcp-server-accepts-unscoped-access-tokens",
  "static-byok-access-token-expires-without-session-renewal",
  "agent-privileged-actions-bypass-trusted-approval-hooks",
  "mcp-collection-tool-has-no-bounded-continuation",
  "framework-api-incompatible-with-installed-version"
]
} as const;
