import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

import candidate0 from './unbounded-response-buffering-in-workers.js';
import candidate1 from './untracked-asynchronous-work-after-worker-response.js';
import candidate2 from './request-data-stored-in-reused-worker-module-state.js';
import candidate3 from './worker-bindings-diverge-from-deployment-configuration.js';
import candidate4 from './worker-credentials-embedded-in-source-or-public-configuration.js';
import candidate5 from './worker-failure-silently-bypassed-to-origin.js';
import candidate6 from './production-worker-failures-lack-usable-traces.js';
import candidate7 from './durable-object-critical-state-kept-only-in-memory.js';
import candidate8 from './unrelated-tenants-serialized-through-one-durable-object.js';
import candidate9 from './durable-object-concurrency-gate-held-over-external-io.js';
import candidate10 from './durable-object-alarm-overwritten-by-independent-job.js';
import candidate11 from './eventually-consistent-kv-used-for-immediate-revocation.js';
import candidate12 from './non-atomic-kv-read-modify-write.js';
import candidate13 from './queue-consumer-repeats-non-idempotent-side-effects.js';
import candidate14 from './queue-consumer-acknowledges-failed-message.js';
import candidate15 from './workflow-retry-repeats-non-idempotent-operation.js';
import candidate16 from './hyperdrive-cached-query-used-as-fresh-authorization.js';
import candidate17 from './gateway-forward-policy-targets-worker-without-middleware-entrypoint.js';
import candidate18 from './gateway-continuation-used-to-reroute-request.js';
import candidate19 from './turnstile-frontend-only-verification.js';
import candidate20 from './turnstile-verification-ignores-hostname-or-action.js';
import candidate21 from './feature-flag-server-token-exposed-in-browser-sdk.js';
import candidate22 from './feature-flag-update-replaces-unrelated-targeting-rules.js';
import candidate23 from './preview-worker-writes-to-production-binding.js';
import candidate24 from './agent-queue-retry-exhaustion-loses-required-work.js';
import candidate25 from './sandbox-worker-package-and-image-on-incompatible-sdk-lines.js';

/** Draft candidate registry only; deliberately not imported by the live catalog. */
export const candidates = [
  candidate0,
  candidate1,
  candidate2,
  candidate3,
  candidate4,
  candidate5,
  candidate6,
  candidate7,
  candidate8,
  candidate9,
  candidate10,
  candidate11,
  candidate12,
  candidate13,
  candidate14,
  candidate15,
  candidate16,
  candidate17,
  candidate18,
  candidate19,
  candidate20,
  candidate21,
  candidate22,
  candidate23,
  candidate24,
  candidate25,
] satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
