import candidate1 from './api-key-used-as-end-user-authentication.js';
import candidate2 from './api-gateway-backend-remains-publicly-accessible.js';
import candidate3 from './quota-metric-renamed-before-old-gateways-retire.js';
import candidate4 from './operation-security-override-disables-quota-tracking.js';
import candidate5 from './operation-backend-path-translation-silently-changes-routing.js';
import candidate6 from './statefulset-not-covered-by-effective-disruption-budget.js';
import candidate7 from './statefulset-counted-ready-without-readiness-probes.js';
import candidate8 from './database-write-and-event-publish-can-diverge.js';
import candidate9 from './consumer-replays-non-idempotent-side-effects.js';
import candidate10 from './transient-event-failure-is-acknowledged.js';
import candidate11 from './agent-tool-egress-not-governed-by-authorization-policy.js';
import candidate12 from './evaluation-quality-gate-weakened-to-mask-regressions.js';
import candidate13 from './integration-reports-success-while-steps-fail.js';
import candidate14 from './dpop-private-key-exportable-in-client-code.js';
import candidate15 from './dpop-nonce-challenge-retries-with-stale-proof.js';

/** Staging only: never imported by the production signal registry. */
export const googleSkillCandidates = [
  candidate1, // api-key-used-as-end-user-authentication
  candidate2, // api-gateway-backend-remains-publicly-accessible
  candidate3, // quota-metric-renamed-before-old-gateways-retire
  candidate4, // operation-security-override-disables-quota-tracking
  candidate5, // operation-backend-path-translation-silently-changes-routing
  candidate6, // statefulset-not-covered-by-effective-disruption-budget
  candidate7, // statefulset-counted-ready-without-readiness-probes
  candidate8, // database-write-and-event-publish-can-diverge
  candidate9, // consumer-replays-non-idempotent-side-effects
  candidate10, // transient-event-failure-is-acknowledged
  candidate11, // agent-tool-egress-not-governed-by-authorization-policy
  candidate12, // evaluation-quality-gate-weakened-to-mask-regressions
  candidate13, // integration-reports-success-while-steps-fail
  candidate14, // dpop-private-key-exportable-in-client-code
  candidate15, // dpop-nonce-challenge-retries-with-stale-proof
] as const;
