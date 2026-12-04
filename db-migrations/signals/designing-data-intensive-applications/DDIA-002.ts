import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-002.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-closed-loop-load-generation-conceals-queueing-under-overload',
    name: 'Closed-Loop Load Generation Conceals Queueing Under Overload',
    summary:
        'A load-test harness waits for each prior response before generating more work while claiming to model an independent arrival rate, understating queues and tail latency.',
    source: 'ai',
    category: 'TST',
    areas: ['tests'],
    problem:
        'A benchmark intends to measure behavior under a specified incoming request rate but its client loop generates a new request only when the last request returns. As the server slows, the generator also slows, reducing offered load exactly when saturation should be exercised. Response-time samples omit waiting that independent real-world arrivals would experience.',
    consequences:
        '- Throughput and p99 estimates can look stable during saturation while requests would queue or time out at the intended arrival rate.\n- Regressions involving head-of-line blocking and admission control may remain undetected until production.',
    detection:
        "- Read load-test code and settings: are inter-arrival times fixed or sampled independently, or is each new request contingent on prior completion?\n- Compare scheduled and actual request-start timestamps and offered-rate histograms during induced slowdown; verify whether lateness is measured or corrected rather than silently dropping scheduled arrivals.\n- Check the test's stated goal. A deliberately concurrency-limited, closed-loop benchmark is not necessarily invalid; it becomes a signal when interpreted as an independent-arrival capacity test.",
    remediation:
        '- Use an open-loop or appropriately arrival-rate-driven generator with measured scheduling lag and representative burst distributions.\n- Record offered rate, completed rate, errors, queue/timeout delays and response-time histograms separately; disclose generator resource limits and validate with controlled overload.',
    exceptions:
        '- Closed-loop clients and fixed-concurrency benchmarks are valid for measuring that _specific_ workload or a user think-time scenario.\n- Not every application receives independent arrivals; select the arrival model based on real system behavior and test objective.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
