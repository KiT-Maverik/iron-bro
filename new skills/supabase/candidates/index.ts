import type { ReviewedSignalSeed } from '../../../db-migrations/importCatalog.js';

import candidate0 from './absolute-instants-stored-as-local-timestamps.js';
import candidate1 from './anonymous-account-mistaken-for-verified-user.js';
import candidate2 from './app-database-role-granted-unnecessary-privileges.js';
import candidate3 from './bulk-ingest-performs-one-transaction-per-row.js';
import candidate4 from './composite-index-prefix-mismatches-workload.js';
import candidate5 from './data-api-table-missing-role-grant.js';
import candidate6 from './database-connections-scale-with-each-request.js';
import candidate7 from './definer-view-bypasses-table-rls.js';
import candidate8 from './deleted-user-access-token-still-authorizes.js';
import candidate9 from './exposed-table-without-row-level-security.js';
import candidate10 from './external-io-performed-while-holding-db-lock.js';
import candidate11 from './foreign-key-lookup-unindexed-during-parent-deletion.js';
import candidate12 from './frequent-selective-query-without-usable-index.js';
import candidate13 from './full-index-bloated-by-irrelevant-rows.js';
import candidate14 from './heap-fetch-heavy-query-with-uncovered-index.js';
import candidate15 from './idle-in-transaction-sessions-retain-locks.js';
import candidate16 from './jsonb-query-uses-incompatible-index-operators.js';
import candidate17 from './large-retention-table-deletion-causes-operational-spikes.js';
import candidate18 from './management-token-unnecessarily-broad.js';
import candidate19 from './monetary-values-stored-without-exact-decimal-semantics.js';
import candidate20 from './multirow-transaction-lock-order-inconsistency.js';
import candidate21 from './named-prepared-statements-assume-sticky-session.js';
import candidate22 from './parallel-job-workers-block-on-first-queued-row.js';
import candidate23 from './per-record-dependent-reads-create-n-plus-one-queries.js';
import candidate24 from './planner-statistics-stale-after-data-distribution-change.js';
import candidate25 from './quoted-schema-identifiers-mismatch-application-sql.js';
import candidate26 from './revoked-permission-remains-in-jwt.js';
import candidate27 from './rls-policy-repeats-stable-identity-work-per-row.js';
import candidate28 from './rls-update-row-invisible-to-user.js';
import candidate29 from './role-only-row-access-policy.js';
import candidate30 from './schema-change-skips-project-migration-source.js';
import candidate31 from './security-definer-function-exposes-privileged-operation.js';
import candidate32 from './select-then-insert-allows-duplicate-race.js';
import candidate33 from './sequential-id-policy-hurts-write-heavy-index-locality.js';
import candidate34 from './storage-overwrite-policy-missing-required-permissions.js';
import candidate35 from './substring-scans-used-for-token-search.js';
import candidate36 from './supabase-privileged-key-shipped-to-client.js';
import candidate37 from './unattributed-production-database-query-cost.js';
import candidate38 from './unbounded-offset-pagination-degrades-on-deep-pages.js';
import candidate39 from './update-policy-permits-row-owner-reassignment.js';
import candidate40 from './user-editable-jwt-claim-controls-access.js';

/** Source-scoped editorial candidates, never registered for live catalog import. */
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
  candidate26,
  candidate27,
  candidate28,
  candidate29,
  candidate30,
  candidate31,
  candidate32,
  candidate33,
  candidate34,
  candidate35,
  candidate36,
  candidate37,
  candidate38,
  candidate39,
  candidate40,
] as const;

export const candidateSlugs = candidates.map((candidate) => candidate.slug);

/** Explicitly empty memberships until an editor approves this candidate. */
export const candidateImportEntries = candidates.map((signal) => ({
  signal,
  setSlugs: [] as string[],
  sourcePath: `new skills/supabase/candidates/${signal.slug}.ts`,
})) satisfies readonly ReviewedSignalSeed[];
