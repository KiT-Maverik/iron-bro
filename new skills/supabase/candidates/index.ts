import type { PublishedSignalSeed } from '../../../db-migrations/types.js';
import candidate0 from './absolute-instants-stored-as-local-timestamps.js';
import candidate1 from './anonymous-account-mistaken-for-verified-user.js';
import candidate2 from './app-database-role-granted-unnecessary-privileges.js';
import candidate3 from './data-api-table-missing-role-grant.js';
import candidate4 from './database-connections-scale-with-each-request.js';
import candidate5 from './definer-view-bypasses-table-rls.js';
import candidate6 from './exposed-table-without-row-level-security.js';
import candidate7 from './external-io-performed-while-holding-db-lock.js';
import candidate8 from './foreign-key-lookup-unindexed-during-parent-deletion.js';
import candidate9 from './full-index-bloated-by-irrelevant-rows.js';
import candidate10 from './heap-fetch-heavy-query-with-uncovered-index.js';
import candidate11 from './idle-in-transaction-sessions-retain-locks.js';
import candidate12 from './large-retention-table-deletion-causes-operational-spikes.js';
import candidate13 from './management-token-unnecessarily-broad.js';
import candidate14 from './monetary-values-stored-without-exact-decimal-semantics.js';
import candidate15 from './multirow-transaction-lock-order-inconsistency.js';
import candidate16 from './named-prepared-statements-assume-sticky-session.js';
import candidate17 from './parallel-job-workers-block-on-first-queued-row.js';
import candidate18 from './planner-statistics-stale-after-data-distribution-change.js';
import candidate19 from './quoted-schema-identifiers-mismatch-application-sql.js';
import candidate20 from './revoked-permission-remains-in-jwt.js';
import candidate21 from './rls-policy-repeats-stable-identity-work-per-row.js';
import candidate22 from './rls-update-row-invisible-to-user.js';
import candidate23 from './role-only-row-access-policy.js';
import candidate24 from './schema-change-skips-project-migration-source.js';
import candidate25 from './security-definer-function-exposes-privileged-operation.js';
import candidate26 from './random-primary-keys-degrade-write-heavy-index-locality.js';
import candidate27 from './storage-overwrite-policy-missing-required-permissions.js';
import candidate28 from './substring-scans-used-for-token-search.js';
import candidate29 from './unattributed-production-database-query-cost.js';
import candidate30 from './unbounded-offset-pagination-degrades-on-deep-pages.js';
import candidate31 from './update-policy-permits-row-owner-reassignment.js';
import candidate32 from './user-editable-jwt-claim-controls-access.js';

/** Source-local reviewed hypotheses; intentionally unregistered in the production catalog. */
export const candidates = [
  candidate0, // absolute-instants-stored-as-local-timestamps
  candidate1, // anonymous-account-mistaken-for-verified-user
  candidate2, // app-database-role-granted-unnecessary-privileges
  candidate3, // data-api-table-missing-role-grant
  candidate4, // database-connections-scale-with-each-request
  candidate5, // definer-view-bypasses-table-rls
  candidate6, // exposed-table-without-row-level-security
  candidate7, // external-io-performed-while-holding-db-lock
  candidate8, // foreign-key-lookup-unindexed-during-parent-deletion
  candidate9, // full-index-bloated-by-irrelevant-rows
  candidate10, // heap-fetch-heavy-query-with-uncovered-index
  candidate11, // idle-in-transaction-sessions-retain-locks
  candidate12, // large-retention-table-deletion-causes-operational-spikes
  candidate13, // management-token-unnecessarily-broad
  candidate14, // monetary-values-stored-without-exact-decimal-semantics
  candidate15, // multirow-transaction-lock-order-inconsistency
  candidate16, // named-prepared-statements-assume-sticky-session
  candidate17, // parallel-job-workers-block-on-first-queued-row
  candidate18, // planner-statistics-stale-after-data-distribution-change
  candidate19, // quoted-schema-identifiers-mismatch-application-sql
  candidate20, // revoked-permission-remains-in-jwt
  candidate21, // rls-policy-repeats-stable-identity-work-per-row
  candidate22, // rls-update-row-invisible-to-user
  candidate23, // role-only-row-access-policy
  candidate24, // schema-change-skips-project-migration-source
  candidate25, // security-definer-function-exposes-privileged-operation
  candidate26, // random-primary-keys-degrade-write-heavy-index-locality
  candidate27, // storage-overwrite-policy-missing-required-permissions
  candidate28, // substring-scans-used-for-token-search
  candidate29, // unattributed-production-database-query-cost
  candidate30, // unbounded-offset-pagination-degrades-on-deep-pages
  candidate31, // update-policy-permits-row-owner-reassignment
  candidate32, // user-editable-jwt-claim-controls-access
] satisfies readonly PublishedSignalSeed[];

export const candidateSlugs = candidates.map(candidate => candidate.slug);
