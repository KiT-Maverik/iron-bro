import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-006.md. */
const signal = {
    slug: 'unmeasured-ci-optimization',
    name: 'Unmeasured CI Optimization',
    summary: 'Pipeline changes are adopted without comparing actual duration, compute cost, and reliability.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Pipeline optimizations are selected from intuition, a single successful run or unrepresentative cache state instead of comparable measurements of wall-clock latency, job-seconds and failed-run feedback. Without a measured baseline, a change that looks faster in one workflow may raise overall compute cost, increase queueing or regress the common developer path.',
    consequences:
        '- A seemingly faster workflow may cost more resources or be less reliable.\n- Dependency analysis, cache restoration, artifact transfer, or scheduling overhead can outweigh the tasks those mechanisms avoid.\n- An optimization that succeeds on a warm cache or a single small change can regress full builds, cold starts, or common workload mixes.',
    detection:
        'Compare the same source, toolchain, runner capacity and representative change mix across competing execution strategies. Inspect total wall-clock time, job-seconds, cache/dependency-analysis overhead, queue delay, artifact movement and reliability across repeated warm and cold runs. A single favorable build is weak evidence if it excludes the normal range of changed inputs.\n\n**Code Complete, Ch. 30 §30.3 (p. 717):** McConnell reports that Microsoft Word developers found a full rebuild faster than extensive incremental dependency analysis in their *specific historical environment*. This illustrates why a seemingly efficient incremental approach must be measured end-to-end, **not** a general recommendation to disable incremental builds. Reproduce equivalent behavior on the target repository before recommending either option. Distinguish this signal from **CI-004** (verified unnecessary scope), **CI-012** (ineffective cache strategy), and **CCOMP-018** (stale outputs due to missing invalidation inputs).\n\n**Evidence threshold:** Locate the committed pipeline optimization, benchmark script, PR rationale or recurring choice being evaluated and identify its explicit claimed benefit (faster feedback, lower runner cost or fewer job-seconds). Compare this claim with available representative measurements and show an important unexamined counter-cost (cache misses, cold starts, failure rate or total job-seconds), or a decision repeatedly based on invalid comparisons. Missing benchmark data alone does not prove the chosen pipeline is wrong. If only static CI YAML is accessible and no claim or consequential optimization decision can be established, record **unverified measurement gap**, not a confirmed performance anti-pattern. Keep correctness validation mandatory independent of speed comparisons.',
    remediation:
        'Establish a representative baseline, compare plausible alternatives with repeatable experiments, and record wall-clock time, compute usage, reliability and significant setup/invalidation overhead. Preserve a reliable correctness baseline; choose the simpler strategy when results are statistically or practically indistinguishable. Re-measure when build graphs, runtimes, cache providers or workloads change.',
    exceptions:
        'A trivial change may not warrant a full experiment if its impact is already established. Correctness-critical conservative builds are appropriate without proof they are fastest, and measured full builds can be preferable to a fragile incremental graph. A single benchmark is not definitive across all environments.',
    supportingPublications: ['code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
