import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-main-thread-blocked-by-ui-work',
    name: 'Main Thread Blocked by UI Work',
    summary:
        'Expensive synchronous client-side work monopolizes the browser main thread and measurably delays input, navigation, or rendering.',
    source: 'ai',
    category: 'PRF',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An interactive path performs expensive synchronous parsing, sorting, filtering, formatting, calculations, rendering preparation, or other CPU-heavy work on the browser main thread. Under representative input size or device capability, the work forms long tasks that prevent the browser from servicing input and updating the screen promptly. This is distinct from unnecessary server-versus-client placement and from forced synchronous layout caused by interleaved DOM reads and writes.',
    consequences:
        'Typing, scrolling, button response and route changes feel frozen; the UI cannot paint pending feedback or cancel promptly, and interaction latency rises for low-end devices or large datasets. The worst cases create apparent hangs.',
    detection:
        'Profile representative interactions with realistic data volumes and device CPU conditions using browser performance traces or Long Tasks/INP-related evidence. Attribute the delay to concrete synchronous work, distinguishing pure JavaScript CPU computation from layout thrashing (FE-PF-001), network delay, hydration, and one-time unavoidable initialization. Identify a user-observable interaction delay rather than asserting all large loops are defects.',
    recommendations:
        'Remove unnecessary recomputation, memoize truly reusable derived results when measured, paginate or virtualize expensive render paths where applicable, yield between bounded chunks, defer noncritical work, or move suitable pure CPU tasks to a Worker. Verify correctness, cancellation and data ownership while changing scheduling, then remeasure interaction latency. Do not blindly add memoization or Workers for cheap operations.',
    exceptions:
        'Short bounded calculations, off-main-thread work, and justified initialization without meaningful interaction impact should not be flagged. A profiler should show a realistic cost before prescribing architectural complexity.',
    supportingPublications: ['webdev-long-tasks'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
