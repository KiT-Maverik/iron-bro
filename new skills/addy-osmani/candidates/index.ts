import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import nonAtomicIdempotencyKeyClaim from './non-atomic-idempotency-key-claim.js';
import inconsistentApiErrorShapes from './inconsistent-api-error-shapes.js';
import unboundedListEndpoint from './unbounded-list-endpoint.js';
import nPlusOneQueriesInListRendering from './n-plus-one-queries-in-list-rendering.js';
import criticalImagesOversizedForDisplay from './critical-images-oversized-for-display.js';
import reactUpdatesRerenderUnrelatedSubtrees from './react-updates-rerender-unrelated-subtrees.js';

import dynamicUiStatusNotAnnounced from './dynamic-ui-status-not-announced.js';
import missingEmptyAndErrorStateFeedback from './missing-empty-and-error-state-feedback.js';
import destructiveOperationUsesUntrustedTargetPath from './destructive-operation-uses-untrusted-target-path.js';
import userControlledServerFetchAcceptsInternalAddresses from './user-controlled-server-fetch-accepts-internal-addresses.js';
import thirdPartyResponseBypassesRuntimeValidation from './third-party-response-bypasses-runtime-validation.js';
import agentExecutesInstructionsFromUntrustedObservations from './agent-executes-instructions-from-untrusted-observations.js';
import ciQualityGatesSilencedByTestSkips from './ci-quality-gates-silenced-by-test-skips.js';

import breakingApiChangeWithoutConsumerMigration from './breaking-api-change-without-consumer-migration.js';
import productionRequestsLackCrossServiceCorrelation from './production-requests-lack-cross-service-correlation.js';
import alertsIgnoreUserVisibleServiceFailures from './alerts-ignore-user-visible-service-failures.js';

import productionDeploymentHasNoWorkableRollback from './production-deployment-has-no-workable-rollback.js';
import frameworkApiIncompatibleWithInstalledVersion from './framework-api-incompatible-with-installed-version.js';
import refactorLeavesUnreachableImplementation from './refactor-leaves-unreachable-implementation.js';

// Source-local, unpublished staging registry. Never imported by DB migration.
export const candidates = [
  nonAtomicIdempotencyKeyClaim,
  inconsistentApiErrorShapes,
  unboundedListEndpoint,
  nPlusOneQueriesInListRendering,
  criticalImagesOversizedForDisplay,
  reactUpdatesRerenderUnrelatedSubtrees,

  dynamicUiStatusNotAnnounced,
  missingEmptyAndErrorStateFeedback,
  destructiveOperationUsesUntrustedTargetPath,
  userControlledServerFetchAcceptsInternalAddresses,
  thirdPartyResponseBypassesRuntimeValidation,
  agentExecutesInstructionsFromUntrustedObservations,
  ciQualityGatesSilencedByTestSkips,

  breakingApiChangeWithoutConsumerMigration,
  productionRequestsLackCrossServiceCorrelation,
  alertsIgnoreUserVisibleServiceFailures,

  productionDeploymentHasNoWorkableRollback,
  frameworkApiIncompatibleWithInstalledVersion,
  refactorLeavesUnreachableImplementation,

] satisfies PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
