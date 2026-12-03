import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-029.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-processing-time-windows-misstate-event-time-activity',
    name: 'Processing-Time Windows Misstate Event-Time Activity',
    summary:
        "A stream aggregation measures when delayed events were consumed rather than when their activities occurred, contradicting the metric's time semantics during backlog and replay.",
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'tooling'],
    problem:
        "A stream analytics job assigns events to rate, count or trend windows using the processing machine's receive/processing timestamp, although the reported metric promises when the source actions happened. Retries, consumer restarts, backfills and broker delays reassign past events into the current window, creating false spikes and gaps.",
    consequences:
        '- Operational alerts and historical analytics report artificial surges or idle intervals during routine recovery.\n- Reprocessing identical source events at a different speed changes past results and can trigger wrong business decisions.',
    detection:
        '- Identify the semantic time axis promised by the metric and trace its window timestamp extractor, ingestion timestamps, event timestamps and watermark assignment.\n- Pause a consumer for a known interval, then replay a steady-rate event sequence at high speed; compare produced windows against the source event timestamps, as in Figure 11-7.\n- Check whether the application intentionally measures processing load or arrival rate; processing-time metrics can be correct for that different question.',
    remediation:
        '- Choose event-time windows using a validated event timestamp (with explicit timezone/unit and trust assumptions), then define lateness/watermark handling.\n- Expose processing-time or ingestion-time measurements as distinct, accurately named metrics when useful; test pause/replay effects.',
    exceptions:
        '- A processing-latency dashboard should use processing/ingestion time, not historical event time.\n- A strictly real-time stream with proven negligible lag may intentionally use processing-time windows when the stated accuracy tolerance permits it.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
