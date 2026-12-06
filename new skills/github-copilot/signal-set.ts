/** Draft proposal. Intentionally not registered. */
export const proposedSignalSet = {
  "slug": "github-awesome-copilot-engineering-failures",
  "name": "Agent, MCP and CI Engineering Failure Modes",
  "suggestedType": "prebuilt",
  "status": "draft-unregistered",
  "candidateSlugs": [
    "agent-tool-authorization-entrusted-to-prompts",
    "untrusted-agent-context-allowed-to-rewrite-goals",
    "delegated-agents-inherit-excessive-privileges",
    "agent-generated-code-runs-with-host-privileges",
    "agent-approval-not-bound-to-exact-action",
    "agent-checkpoints-omit-side-effect-state",
    "agent-reports-success-without-verifying-effects",
    "llm-evaluations-replace-model-with-deterministic-stub",
    "mcp-tool-launcher-uses-mutable-package-selector",
    "mcp-credentials-embedded-in-shareable-config",
    "github-actions-untrusted-event-data-in-shell-script",
    "privileged-ci-executes-untrusted-build-artifacts",
    "github-actions-token-granted-unused-write-scopes",
    "network-mcp-server-omits-requester-authorization",
    "behavior-changes-lack-targeted-regression-assertions",
    "published-docs-disagree-with-executable-behavior",
    "api-client-model-no-longer-matches-server-contract",
    "repeated-agent-failures-not-captured-as-enforceable-checks"
  ]
} as const;
