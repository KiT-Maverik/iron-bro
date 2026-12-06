import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate0 from './agent-queue-retry-exhaustion-loses-required-work.js';
import candidate1 from './durable-object-alarm-overwritten-by-independent-job.js';
import candidate2 from './durable-object-concurrency-gate-held-over-external-io.js';
import candidate3 from './durable-object-critical-state-kept-only-in-memory.js';
import candidate4 from './eventually-consistent-kv-used-for-immediate-revocation.js';
import candidate5 from './feature-flag-update-replaces-unrelated-targeting-rules.js';
import candidate6 from './gateway-continuation-used-to-reroute-request.js';
import candidate7 from './gateway-forward-policy-targets-worker-without-middleware-entrypoint.js';
import candidate8 from './hyperdrive-cached-query-used-as-fresh-authorization.js';
import candidate9 from './non-atomic-kv-read-modify-write.js';
import candidate10 from './preview-worker-writes-to-production-binding.js';
import candidate11 from './production-worker-failures-lack-usable-traces.js';
import candidate12 from './sandbox-worker-package-and-image-on-incompatible-lines.js';
import candidate13 from './turnstile-frontend-only-verification.js';
import candidate14 from './turnstile-verification-ignores-hostname-or-action.js';
import candidate15 from './unbounded-response-buffering-in-workers.js';
import candidate16 from './unrelated-tenants-serialized-through-one-durable-object.js';
import candidate17 from './untracked-asynchronous-work-after-worker-response.js';
import candidate18 from './worker-bindings-diverge-from-deployment-configuration.js';
import candidate19 from './worker-credentials-embedded-in-source-or-public-configuration.js';
import candidate20 from './worker-failure-silently-bypassed-to-origin.js';

/** Reviewed source-local candidates. Not imported by the live signal registry. */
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
] satisfies readonly PublishedSignalSeed[];
export const candidateSlugs = candidates.map((candidate) => candidate.slug);
