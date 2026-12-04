import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-003.md (original ID SEG-003). */
const signal = {
    slug: 'metric-population-does-not-represent-the-claimed-outcome',
    name: 'Metric Population Does Not Represent the Claimed Outcome',
    summary:
        'Instrumented measurements combine relevant and unrelated events in a way that misstates the behavior they claim to quantify.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['tooling', 'data-pipelines'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A dashboard or automated metric claims to measure a specific experience, reliability property or workflow outcome, but its underlying event selection includes work that does not represent that outcome, or excludes consequential eligible events. The measurement remains numerically correct for the collected events while misleading consumers about the stated quantity. For example, aggregating interactive build-wait latency with background builds that never block a developer can misstate the developer's waiting experience.",
    consequences:
        '- Engineering decisions optimize the wrong population and can improve a proxy while degrading the experience or property it purportedly represents.\n- Regression thresholds, optimization comparisons and reports give false assurance, especially when automatic processes generate many events.',
    detection:
        "1. Locate the metric implementation or query, its documented purpose and the events that contribute to its numerator, denominator, aggregation and filters.\n2. Trace real producing paths: interactive versus background jobs, user versus synthetic requests, successes versus failures or other _semantically relevant_ populations. Check whether included and excluded events match the explicit objective.\n3. Use representative traces, sample records, known workflows or an independent measurement to test the population and denominator. Demonstrate a meaningful bias; a metric name alone cannot establish what it promises.\n4. Inspect breakdowns and companion indicators. A broad aggregate can be valid if its stated purpose is broad and consumers do not treat it as a narrower experience metric.\n\n**Source boundary:** The book's Chapter 7 example concerns an engineering-productivity study; do not translate its Goals/Signals/Metrics terminology into a requirement to expose Iron Bro catalog signals. Report only demonstrable instrumentation or query mismatches visible in the repository, not presumed motives or individual employee performance.",
    remediation:
        'Define the intended measurement population and inclusion rules explicitly. Filter or segment irrelevant events at collection or query time, add source tags where needed, and label aggregates according to the quantity they actually measure. Validate the revised proxy against known workflows or an independent sample; preserve separately useful operational metrics when broad resource usage is itself important.',
    exceptions:
        'Metrics describing _all_ builds, requests or resource consumption may legitimately include automation and background traffic. Approximate proxies can be appropriate if their limitations are disclosed and do not invalidate the decision being made. Absence of a perfect quantitative productivity metric is not itself a software defect.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
