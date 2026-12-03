import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-012.md. */
const signal = {
    slug: 'inefficient-cache-configuration',
    name: 'Inefficient Cache Configuration',
    summary: 'Build caches are absent, misconfigured, or disabled without measuring effects.',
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
        'Configured cache keys, paths or execution order fail to capture reusable build artifacts, or a disabled cache forces repeated recomputation without a measured correctness or cost benefit. The same green job can provide no evidence that caching worked.',
    consequences:
        '- CI reruns expensive compilation, dependency downloads or asset generation even when inputs have not changed, increasing latency and cloud cost.\n- Misleading cache success can delay diagnosis, while overly broad keys may reuse stale outputs and introduce correctness risk.',
    detection:
        '- Compare configured cache inputs, keys, restore locations and save paths with actual build outputs and build-tool caches. Verify whether caches are populated and reused, not merely whether the cache action returned success.\n- Inspect hit/miss data, invalidation correctness, artifact sizes, execution time and transfer overhead over representative runs. Detect unsafe key reuse separately from simply low hit rates.\n- Flag only a documented ineffective or wasteful cache affecting an important workflow; intentional cache removal can be sensible when misses, nondeterminism or upload costs dominate.\n\n**Remote-cache benefit and safety check (Software Engineering at Google, Chapter 18):** measure hit/miss rates, artifact transfer time and end-to-end build latency on representative clean and warm builds. A remote cache can cost more than rebuilding when artifacts are small or the server is distant. Validate that entries are keyed to the _complete declared input set_, not only a task name, but diagnose a genuine missing build-rule dependency as SEG-010 rather than issuing two findings for the same stale output. A correctly disabled cache may be preferable to an ineffective or unsafe one.',
    remediation:
        '- Correct nonexistent paths, invalid key composition and restore/save timing so cached artifacts correspond to tool outputs and relevant inputs.\n- Add a small path-existence or cache-effectiveness check and compare repeated cold/warm runs using the same workload before deciding to keep caching.\n- Prefer disabling a harmful or unreliable cache over forcing reuse; protect correctness against stale artifacts with explicit invalidation.',
    exceptions:
        '- Caching may be intentionally disabled when artifacts are cheap, invalidation is unsafe, cache transfer exceeds recomputation cost or reproducibility matters more than latency.\n- A low hit rate is not itself a defect when each run genuinely has different inputs.',
    supportingPublications: [
        'software-engineering-at-google',
        'source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
