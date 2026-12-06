import candidate0 from './compute-background-job-relies-on-idle-process.js';
import candidate1 from './compute-deploy-implicitly-targets-production.js';
import candidate2 from './compute-deploy-uses-stale-build-output.js';
import candidate3 from './compute-handler-exceeds-first-byte-deadline.js';
import candidate4 from './dependent-database-writes-escape-transaction.js';
import candidate5 from './destructive-prisma-command-without-confirmed-target.js';
import candidate6 from './interactive-transaction-held-open-across-slow-work.js';
import candidate7 from './migration-history-marked-applied-without-reconciliation.js';
import candidate8 from './migration-shadow-database-not-isolated.js';
import candidate9 from './mongodb-upgrade-drops-transaction-atomicity.js';
import candidate10 from './mongodb-upgrade-loses-index-parity.js';
import candidate11 from './orm-upgrade-skips-behavioral-parity-checks.js';
import candidate12 from './postgres-upgrade-without-migration-baseline.js';
import candidate13 from './preview-environment-reuses-production-database.js';
import candidate14 from './prisma-client-created-per-request.js';
import candidate15 from './prisma-compute-provisioning-removal-destroys-resource.js';
import candidate16 from './prisma-v7-upgrade-misses-explicit-environment-loading.js';
import candidate17 from './sql-adapter-erases-original-driver-errors.js';
import candidate18 from './sql-adapter-reissues-commit-or-rollback.js';
import candidate19 from './sql-adapter-result-mapping-loses-type-information.js';
import candidate20 from './sql-adapter-splits-migration-script-by-semicolons.js';
import candidate21 from './sql-adapter-transactions-share-a-connection.js';
import candidate22 from './unbounded-nested-relational-query.js';
import candidate23 from './untracked-production-schema-push.js';
import candidate24 from './untrusted-input-interpolated-into-raw-sql.js';

/** Isolated draft candidates, never imported by the published catalog or DB loader. */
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
] as const;

export const candidateSlugs = candidates.map((candidate) => candidate.slug);
