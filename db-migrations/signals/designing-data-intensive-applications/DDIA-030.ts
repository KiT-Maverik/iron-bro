import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-030.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-late-event-handling-silently-violates-finalized-window-accuracy',
    name: 'Late Event Handling Silently Violates Finalized Window Accuracy',
    summary:
        'Event-time aggregations close windows without a defined lateness and correction policy even though relevant delayed events are expected and required for correctness.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'tooling'],
    problem:
        'A streaming operator finalizes a time window at a processing cutoff or watermark but has no deliberate contract for relevant late arrivals. Required events delayed by offline devices, network partitions or replay are dropped silently or added without updating downstream published results. An algorithm may be event-time aware yet still misstate totals because finality is assumed without a lateness policy.',
    consequences:
        '- Billing, fraud, traffic and usage aggregates can permanently omit legitimate late observations or silently contradict already-published results.\n- Alerting and financial calculations can pass normal tests while failing under device reconnection and backlog recovery.',
    detection:
        '- Read watermark generation, allowed-lateness settings, late-data side outputs, retraction/upsert sinks and downstream finalization semantics alongside the business correctness/freshness agreement.\n- Inject valid delayed events after the apparent window end; confirm the pipeline either updates/retracts published aggregates or deliberately drops the events with visible metrics within the agreed tolerance.\n- Distinguish from DDIA-029, which concerns assigning events to the **wrong time axis**. Here event timestamps can be correct but straggler policy is insufficient.',
    remediation:
        '- Choose a justified lateness horizon, watermark strategy and finalization protocol; emit corrected versions/retractions or record bounded drop policy and alerts.\n- Test offline clients, reordered events and multiple stream partitions against downstream exactly-once or revision consumption semantics.',
    exceptions:
        '- Best-effort dashboards may intentionally ignore a measured, bounded share of late events.\n- Watermarks and allowed lateness may already ensure the required outcome; do not demand infinite buffering or perfect completeness from an unbounded stream.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
