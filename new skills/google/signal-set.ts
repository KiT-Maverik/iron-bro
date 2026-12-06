import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Membership proposal for existing canonical company-google set (no new set registration). */
export const googleCompanySetMembershipDraft = {
  setSlug: 'company-google',
  type: 'big-tech' satisfies SignalSetType,
  status: 'integration-reviewed',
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
  "integration-reports-success-while-steps-fail",
  "operation-backend-path-translation-silently-changes-routing",
  "operation-security-override-disables-quota-tracking",
  "quota-metric-renamed-before-old-gateways-retire",
  "statefulset-counted-ready-without-readiness-probes",
  "statefulset-not-covered-by-effective-disruption-budget",
  "transient-event-failure-is-acknowledged",
  "ci-quality-gates-silenced-by-test-skips"
]
} as const;
