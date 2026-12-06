import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate0 from './agent-skill-grants-unnecessary-high-risk-tools.js';
import candidate1 from './bulk-operation-performs-individual-database-writes.js';
import candidate2 from './credential-bearing-object-serialized-into-telemetry.js';
import candidate3 from './error-triage-automation-suppresses-unverified-real-failures.js';
import candidate4 from './fork-pr-jobs-share-persistent-self-hosted-runner.js';
import candidate5 from './frequent-query-missing-matching-index.js';
import candidate6 from './openapi-schema-diverges-from-runtime-payload.js';
import candidate7 from './partial-api-schema-migration-drops-existing-http-methods.js';
import candidate8 from './privileged-workflow-depends-on-mutable-third-party-action.js';
import candidate9 from './security-significant-events-absent-from-audit-trail.js';
import candidate10 from './tenant-unscoped-list-endpoint-exposes-other-organizations.js';

/** Editorial staging only: not imported into the catalog. */
export const candidates = [
  candidate0, // agent-skill-grants-unnecessary-high-risk-tools
  candidate1, // bulk-operation-performs-individual-database-writes
  candidate2, // credential-bearing-object-serialized-into-telemetry
  candidate3, // error-triage-automation-suppresses-unverified-real-failures
  candidate4, // fork-pr-jobs-share-persistent-self-hosted-runner
  candidate5, // frequent-query-missing-matching-index
  candidate6, // openapi-schema-diverges-from-runtime-payload
  candidate7, // partial-api-schema-migration-drops-existing-http-methods
  candidate8, // privileged-workflow-depends-on-mutable-third-party-action
  candidate9, // security-significant-events-absent-from-audit-trail
  candidate10, // tenant-unscoped-list-endpoint-exposes-other-organizations
] satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
