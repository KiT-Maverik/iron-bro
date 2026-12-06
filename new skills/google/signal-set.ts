/** Proposed set only; this file is not connected to the importer. */
export const draftGoogleSkillsSignalSet = {
  slug: 'google-agent-skill-engineering-failures',
  name: 'Engineering Failure Modes from Google Agent Skills',
  type: 'prebuilt',
  status: 'draft-awaiting-integration-review',
  sourceRepository: 'google/skills',
  sourceCommit: '7507b18716900c8487958108079091f1fd7d86c2',
  candidateSlugs: [
  "api-key-used-as-end-user-authentication",
  "api-gateway-backend-remains-publicly-accessible",
  "quota-metric-renamed-before-old-gateways-retire",
  "operation-security-override-disables-quota-tracking",
  "operation-backend-path-translation-silently-changes-routing",
  "statefulset-not-covered-by-effective-disruption-budget",
  "statefulset-counted-ready-without-readiness-probes",
  "database-write-and-event-publish-can-diverge",
  "consumer-replays-non-idempotent-side-effects",
  "transient-event-failure-is-acknowledged",
  "agent-tool-egress-not-governed-by-authorization-policy",
  "evaluation-quality-gate-weakened-to-mask-regressions",
  "integration-reports-success-while-steps-fail",
  "dpop-private-key-exportable-in-client-code",
  "dpop-nonce-challenge-retries-with-stale-proof"
],
} as const;
