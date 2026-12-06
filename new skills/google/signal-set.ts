import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Proposed set only; this file is not connected to the importer. */
export const draftGoogleSkillsSignalSet = {
  slug: 'google-agent-skill-engineering-failures',
  name: 'Engineering Failure Modes from Google Agent Skills',
  type: 'big-tech' satisfies SignalSetType,
  status: 'draft-awaiting-integration-review',
  sourceRepository: 'google/skills',
  sourceCommit: '7507b18716900c8487958108079091f1fd7d86c2',
  candidateSlugs: [
  "agent-tool-egress-not-governed-by-authorization-policy",
  "api-gateway-backend-remains-publicly-accessible",
  "api-key-used-as-end-user-authentication",
  "consumer-replays-non-idempotent-side-effects",
  "database-write-and-event-publish-can-diverge",
  "dpop-nonce-challenge-retries-with-stale-proof",
  "dpop-private-key-exportable-in-client-code",
  "evaluation-quality-gate-weakened-to-mask-regressions",
  "integration-reports-success-while-steps-fail",
  "operation-backend-path-translation-silently-changes-routing",
  "operation-security-override-disables-quota-tracking",
  "quota-metric-renamed-before-old-gateways-retire",
  "statefulset-counted-ready-without-readiness-probes",
  "statefulset-not-covered-by-effective-disruption-budget",
  "transient-event-failure-is-acknowledged"
],
} as const;
