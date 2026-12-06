import type { SignalSetType } from "../../shared/db/src/constants/signalSet.constraints.js";

/** Community-contributed skills are not automatically official GitHub company publications. */
export const proposedSignalSet = {
  slug: 'awesome-copilot-community-skills',
  name: 'Awesome Copilot — Community Engineering Signals',
  description: 'Signals interpreted from individually contributed community skills maintained in github/awesome-copilot; this does not imply GitHub endorsement.',
  type: 'community' satisfies SignalSetType,
  status: 'proposal-only-awaiting-explicit-set-approval',
  sourceRepository: 'github/awesome-copilot',
  sourceCommit: '43a11657b19afaa96568f4736a14f80583b8f583',
  canonicalSlugs: [
  "agent-approval-not-bound-to-exact-action",
  "agent-checkpoints-omit-side-effect-state",
  "agent-generated-code-runs-with-host-privileges",
  "agent-completion-claims-lack-current-verification-evidence",
  "agent-privileged-actions-bypass-trusted-approval-hooks",
  "breaking-api-change-without-consumer-migration",
  "behavior-changes-lack-targeted-regression-assertions",
  "agent-workflow-handoff-expands-authorized-investigation-scope",
  "github-actions-token-granted-unused-write-scopes",
  "github-actions-untrusted-event-data-in-shell-script",
  "llm-evaluations-replace-model-with-deterministic-stub",
  "cli-exposes-credentials-in-arguments-logs-or-fixtures",
  "mcp-tool-launcher-uses-mutable-package-selector",
  "remote-mcp-server-accepts-unscoped-access-tokens",
  "privileged-ci-executes-untrusted-build-artifacts",
  "domain-documentation-implementation-drift",
  "missing-automated-quality-guardrails",
  "agent-executes-instructions-from-untrusted-observations"
]
} as const;
