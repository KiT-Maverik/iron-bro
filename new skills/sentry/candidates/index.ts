import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate0 from './privileged-ci-executes-untrusted-pull-request-code.js';
import candidate1 from './attacker-controlled-github-event-injected-into-shell-script.js';
import candidate2 from './public-pr-comment-can-trigger-privileged-ci-command.js';
import candidate3 from './untrusted-ci-artifact-fed-into-privileged-release.js';
import candidate4 from './fork-pr-jobs-share-persistent-self-hosted-runner.js';
import candidate5 from './privileged-workflow-depends-on-mutable-third-party-action.js';
import candidate6 from './ci-ai-agent-treats-fork-controlled-instructions-as-trusted.js';
import candidate7 from './ci-secret-file-included-in-uploaded-artifacts.js';
import candidate8 from './tenant-unscoped-list-endpoint-exposes-other-organizations.js';
import candidate9 from './object-identifier-lookup-bypasses-authorization.js';
import candidate10 from './orm-relations-loaded-once-per-result-row.js';
import candidate11 from './unbounded-orm-query-materialized-in-request.js';
import candidate12 from './frequent-query-missing-matching-index.js';
import candidate13 from './bulk-operation-performs-individual-database-writes.js';
import candidate14 from './credential-bearing-object-serialized-into-telemetry.js';
import candidate15 from './openapi-schema-diverges-from-runtime-payload.js';
import candidate16 from './partial-api-schema-migration-drops-existing-http-methods.js';
import candidate17 from './security-significant-events-absent-from-audit-trail.js';
import candidate18 from './error-triage-automation-suppresses-unverified-real-failures.js';
import candidate19 from './agent-skill-grants-unnecessary-high-risk-tools.js';

/** Source-local staging registry; intentionally not referenced by db-migrations. */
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
] satisfies PublishedSignalSeed[];

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
