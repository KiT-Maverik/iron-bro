import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-004.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-analytical-scan-workload-starves-latency-sensitive-transactions',
    name: 'Analytical Scan Workload Starves Latency-Sensitive Transactions',
    summary:
        'Large reporting scans and interactive transactional queries share unprotected compute, memory or I/O capacity despite materially different service objectives.',
    source: 'ai',
    category: 'PRF',
    areas: ['database'],
    problem:
        "An architecture routes resource-intensive full-dataset aggregation or reporting jobs to the same bounded database resources used by latency-sensitive online transactions without workload controls or isolation that meet the system's requirements. The issue is not SQL aggregation itself but unprotected contention between unlike access patterns.",
    consequences:
        '- Batch scans, sorts and index/cache churn can increase transaction latency or exhaust database pools and I/O throughput.\n- Availability of online operations may become dependent on the schedule and size of analytics jobs.',
    detection:
        '- Trace report/job connections, scheduled SQL, data source configuration and online request dependencies to their actual database cluster and resource pools.\n- Verify material workload size and latency expectations; inspect query plans, resource-group quotas, read replicas, scheduling windows, limits and observed contention.\n- Do not infer an incident merely because a small application uses one database for both OLTP and reports. Check whether the competing workload is large and relevant.\n- REL-004 covers general shared-capacity failure domains. Prefer this record only for the specific OLAP/OLTP query-and-storage mismatch; report the same capacity incident once, not as two separate findings.',
    remediation:
        '- Apply measured workload isolation: resource pools/quotas, off-peak scheduling, bounded queries, dedicated analytical replicas or an analytical store/ETL when justified.\n- Specify acceptable data freshness for derived reporting copies and verify online latency before and after changing topology.',
    exceptions:
        '- Small bounded reporting queries and deployments with sufficient isolation or headroom are not defects.\n- A separate warehouse is an option, not a mandatory architecture or an automatic improvement for small systems.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
