import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/ci/CI-016.md; independently assigned editorial identity. */
const signal = {
    slug: 'missing-fail-fast-strategy',
    name: 'Missing Fail-Fast Strategy',
    summary: 'Dependent pipeline work continues after an earlier failure makes its result unusable.',
    source: 'ai',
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
        'Dependent CI jobs continue expensive execution after an upstream failure has made their results unusable for the current quality decision. The workflow lacks an appropriate failure-propagation or skip policy for those specific dependencies, while independent diagnostics and compatibility checks may still legitimately run.',
    consequences:
        'Runner capacity is spent on steps that cannot change the failed outcome, increasing queue contention and cost for subsequent revisions. If the workflow obscures the primary upstream failure behind many downstream errors, debugging can also become slower rather than more informative.',
    detection:
        'Find dependent jobs that continue when earlier failures invalidate their result.\n\nInspect fail-fast configuration at each workflow/matrix boundary and compare whether subsequent jobs have independent diagnostic value. Reproduce a known early failure and observe if unnecessary work continues. Do not count coverage or platform-specific matrix outcomes as automatically redundant.',
    remediation:
        'Stop dependent work when upstream failure makes results unusable; keep independent diagnostics running.\n\nUse fail-fast for disposable validation branches or dependent matrices where later outcomes have no value; preserve full matrix reporting when diagnosing compatibility, audit or flaky failures.',
    exceptions:
        'Some downstream checks add valuable failure information despite upstream errors.\n\nA complete matrix is desirable during release verification, interoperability reviews or exploratory failure investigation.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
