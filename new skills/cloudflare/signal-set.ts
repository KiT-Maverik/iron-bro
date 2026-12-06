import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Existing canonical company-cloudflare set; this is membership staging only. */
export const cloudflareCompanyMembershipProposal = {
  setSlug: 'company-cloudflare',
  type: 'big-tech' satisfies SignalSetType,
  editorialStatus: 'integration-reviewed' as const,
  sourceRepository: 'cloudflare/skills',
  sourceCommit: '47dfc2ce969bf62acf8bc231198ade4bb02712e0',
  canonicalSlugs: [
  "agent-queue-retry-exhaustion-loses-required-work",
  "durable-object-alarm-overwritten-by-independent-job",
  "durable-object-concurrency-gate-held-over-external-io",
  "durable-object-critical-state-kept-only-in-memory",
  "eventually-consistent-kv-used-for-immediate-revocation",
  "worker-credentials-embedded-in-source-or-public-configuration",
  "feature-flag-update-replaces-unrelated-targeting-rules",
  "gateway-continuation-used-to-reroute-request",
  "gateway-forward-policy-targets-worker-without-middleware-entrypoint",
  "hyperdrive-cached-query-used-as-fresh-authorization",
  "non-atomic-kv-read-modify-write",
  "preview-worker-writes-to-production-binding",
  "production-worker-failures-lack-usable-traces",
  "transient-event-failure-is-acknowledged",
  "consumer-replays-non-idempotent-side-effects",
  "request-scoped-data-held-in-server-module-state",
  "sandbox-worker-package-and-image-on-incompatible-lines",
  "turnstile-frontend-only-verification",
  "turnstile-verification-ignores-hostname-or-action",
  "unbounded-response-buffering-in-workers",
  "unrelated-tenants-serialized-through-one-durable-object",
  "untracked-asynchronous-work-after-worker-response",
  "worker-bindings-diverge-from-deployment-configuration",
  "worker-failure-silently-bypassed-to-origin"
],
} as const;
