import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-001.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-averaged-percentiles-misrepresent-global-response-time-distribution',
    name: 'Averaged Percentiles Misrepresent Global Response-Time Distribution',
    summary:
        'Latency dashboards or SLO aggregators compute an overall p95/p99 by averaging per-node or per-window percentile values instead of aggregating the underlying observations.',
    source: 'ai',
    category: 'OBS',
    areas: ['data-pipelines', 'infrastructure'],
    problem:
        'A central metrics pipeline collects p95/p99 from workers or time buckets, then applies an arithmetic or weighted average to those percentile statistics as though they were additive. Such a calculation is not the percentile of the combined request population; changes in traffic distribution can make it misleading even when every local value was computed correctly.',
    consequences:
        '- An SLO or regression gate can pass while a materially larger group of requests experiences slow responses, or fire without a corresponding distribution change.\n- Capacity decisions and release comparisons may be based on a statistic that does not represent the user-visible combined latency.',
    detection:
        '- Inspect metric queries, monitoring-as-code, telemetry transforms and reporting jobs for `avg(p95)`, `avg(p99)`, weighted averages of node quantiles, or averaging quantiles across time buckets.\n- Identify the actual quantity the output claims to represent and the aggregation boundaries; verify whether histogram buckets, compatible sketches or raw observations are merged **before** computing the desired quantile.\n- Do not flag a dashboard that deliberately shows _average of individual host p95s_ and labels it accurately; the issue is a false global percentile claim.',
    remediation:
        '- Merge compatible count/histogram distributions or mergeable quantile sketches, then calculate the global quantile at the requested window and scope.\n- If raw distributions cannot be recovered, relabel the metric to describe what it really computes and avoid using it as an end-to-end latency SLO.',
    exceptions:
        '- Per-node percentiles and explicitly named averages of per-node metrics can be operationally useful; they must not be presented as a population-level percentile.\n- Approximate quantile algorithms are legitimate when their error bounds, aggregation semantics and traffic-weighting behavior meet requirements.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
