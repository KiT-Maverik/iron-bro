import type { SignalSetType } from '../../shared/db/src/constants/signalSet.constraints.js';

/** Reviewed editorial proposal only; not a registered signal set. */
export const proposedSignalSet = {
  slug: 'sentry-engineering-skill-signals',
  name: 'Sentry Engineering Skills — Investigative Signals',
  type: 'other' satisfies SignalSetType,
  status: 'proposed-not-approved',
  sourceRepository: 'getsentry/skills',
  sourceCommit: 'a582c51ee29d0f35e6ac321340796f77d43da733',
  canonicalSlugs: [
  "agent-skill-grants-unnecessary-high-risk-tools",
  "github-actions-untrusted-event-data-in-shell-script",
  "bulk-operation-performs-individual-database-writes",
  "privileged-ai-agent-reviews-untrusted-pr-head",
  "eas-build-archive-includes-gitignored-secrets",
  "credential-bearing-object-serialized-into-telemetry",
  "error-triage-automation-suppresses-unverified-real-failures",
  "fork-pr-jobs-share-persistent-self-hosted-runner",
  "frequent-query-missing-matching-index",
  "server-action-mutation-without-object-authorization",
  "openapi-schema-diverges-from-runtime-payload",
  "n-plus-one-queries-in-list-rendering",
  "partial-api-schema-migration-drops-existing-http-methods",
  "privileged-ci-executes-untrusted-build-artifacts",
  "privileged-workflow-depends-on-mutable-third-party-action",
  "wildcard-ai-action-actor-authorization",
  "security-significant-events-absent-from-audit-trail",
  "tenant-unscoped-list-endpoint-exposes-other-organizations",
  "unbounded-list-endpoint"
],
} as const;

/** Corporate attribution proposal. Sentry published these skills, but company-sentry is not yet registered. */
export const proposedCompanySet = {
  slug: 'company-sentry',
  name: 'Sentry',
  type: 'other' satisfies SignalSetType,
  status: 'proposed-not-approved',
  sourceRepository: 'getsentry/skills',
  sourceCommit: 'a582c51ee29d0f35e6ac321340796f77d43da733',
  canonicalSlugs: proposedSignalSet.canonicalSlugs,
} as const;
