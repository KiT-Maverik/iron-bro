import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated AI-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-third-party-scripts-degrade-interactivity',
    name: 'Third-Party Scripts Degrade Interactivity',
    summary:
        'Measured third-party JavaScript execution or loading blocks essential frontend interaction or rendering without a justified loading strategy.',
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
        'Analytics tags, ads, chat widgets, embedded experiences or other externally supplied scripts execute synchronously or consume the main thread/network at critical points. Their loading and initialization can delay UI readiness or cause long input-blocking tasks under realistic conditions. The issue is attributable performance harm, not the mere existence of a third-party dependency.',
    consequences:
        'Core controls feel unresponsive, page startup and interaction metrics regress, and unreliable third-party endpoints can delay user-critical content. Added script weight can be disproportionately costly on slow devices and networks.',
    detection:
        'Profile representative routes under realistic network/CPU conditions; attribute long tasks, request contention, downloaded/parsed bytes, and interaction delay to specific third-party origins or execution contexts. Compare with the dependency disabled or deferred and document the difference. Inspect script placement, async/defer, dynamic import, consent gating, lazy loading, and iframe isolation. Distinguish primary application CPU work (Main Thread Blocked by UI Work), loading of critical LCP resources (FE-PF-002), and genuinely required synchronous integrations. Do not infer slowness solely from script count.',
    recommendations:
        'Remove unneeded scripts, defer or asynchronously load noncritical integrations, delay feature widgets until relevant user intent, isolate costly embeds where practical, and budget third-party performance against user-critical interaction paths. Preserve analytics/consent correctness, security controls, and required functionality; measure before and after. Avoid delaying essential authentication, payment, or compliance flows without reviewing their dependency contract.',
    exceptions:
        'Some third-party code is critical for a workflow or legally required, and optimized async integrations may have negligible measured cost. A dependency should not be flagged just because it is external.',
    supportingPublications: ['webdev-third-party-js'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
