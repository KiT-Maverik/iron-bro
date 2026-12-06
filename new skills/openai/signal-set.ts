/** Editorial proposal only. Do not register this set or import these candidates. */
export const draftSignalSet = {
  "status": "proposal-only",
  "suggestedExistingSetSlug": "company-openai",
  "proposedDisplayName": "OpenAI Codex Skills: Engineering Failure Modes",
  "proposedType": "company",
  "sourceRepository": "openai/skills",
  "sourceCommit": "49f948faa9258a0c61caceaf225e179651397431",
  "candidateSlugs": [
    "overbroad-skill-trigger-routes-unrelated-tasks",
    "cli-exposes-credentials-in-arguments-logs-or-fixtures",
    "cli-json-contract-breaks-on-error-paths",
    "installed-cli-depends-on-source-repository-directory",
    "browser-agent-acts-on-stale-element-snapshot",
    "browser-qa-signoff-skips-visible-state-coverage",
    "critical-widget-state-exists-only-in-client-memory",
    "side-effecting-agent-tools-are-not-retry-safe",
    "mcp-tool-metadata-misrepresents-side-effects",
    "deployment-binds-loopback-instead-of-platform-interface",
    "sensitive-code-has-no-current-knowledgeable-owner",
    "security-threat-model-omits-runtime-trust-boundary",
    "agent-platform-migration-silently-drops-behavior",
    "ci-fix-proposed-without-failing-job-evidence"
  ]
} as const;

export default draftSignalSet;
