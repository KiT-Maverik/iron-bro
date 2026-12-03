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
    problem: 'Downstream jobs continue when an earlier dependency failure makes their result irrelevant.',
    consequences: '- CI performs work that cannot contribute to a successful result.',
    detection: 'Find dependent jobs that continue when earlier failures invalidate their result.\n\nInspect fail-fast configuration at each workflow/matrix boundary and compare whether subsequent jobs have independent diagnostic value. Reproduce a known early failure and observe if unnecessary work continues. Do not count coverage or platform-specific matrix outcomes as automatically redundant.',
    remediation: 'Stop dependent work when upstream failure makes results unusable; keep independent diagnostics running.\n\nUse fail-fast for disposable validation branches or dependent matrices where later outcomes have no value; preserve full matrix reporting when diagnosing compatibility, audit or flaky failures.',
    exceptions: 'Some downstream checks add valuable failure information despite upstream errors.\n\nA complete matrix is desirable during release verification, interoperability reviews or exploratory failure investigation.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
