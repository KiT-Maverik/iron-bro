import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-019.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-elapsed-time-logic-uses-adjustable-wall-clock-timestamps',
    name: 'Elapsed-Time Logic Uses Adjustable Wall-Clock Timestamps',
    summary:
        'A timeout, lease duration or latency measurement subtracts time-of-day readings that may jump backwards or forwards under clock synchronization.',
    source: 'ai',
    category: 'CRS',
    areas: ['backend'],
    problem:
        'A process measures an interval using calendar/system time instead of a monotonic duration source. NTP steps, manual corrections or host clock changes can make the measured elapsed time negative or unexpectedly large, invalidating time-based control decisions.',
    consequences:
        '- Deadlines may expire early or never, making request cancellation, scheduling or resource cleanup unpredictable.\n- Latency and duration measurements may corrupt SLO data or mask hangs.',
    detection:
        '- Inspect duration/deadline calculations for repeated calls to adjustable system time, conversions between monotonic and epoch clocks, and cross-host subtraction.\n- Inject a wall-clock step forward and backward while the process is running; verify that a timeout still triggers after the intended elapsed interval.\n- Distinguish absolute calendar scheduling and persisted timestamps (which often require wall-clock time) from _elapsed-duration_ measurement; check language/runtime guarantees.',
    remediation:
        "- Use the runtime's monotonic clock or steady-time deadline facilities for intervals and timeouts; convert to wall time only for display or durable absolute scheduling where appropriate.\n- Keep monotonic timestamps local to their clock domain; do not compare raw monotonic readings across unrelated hosts.",
    exceptions:
        '- Absolute expiration times or legally defined calendar events legitimately require civil/UTC time and explicit clock-accuracy assumptions.\n- Some deadline implementations already use a monotonic source internally even if the calling API accepts a relative duration.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
