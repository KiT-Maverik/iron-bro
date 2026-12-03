import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-031.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-stream-table-enrichment-uses-wrong-historical-state-version',
    name: 'Stream-Table Enrichment Uses Wrong Historical State Version',
    summary:
        'A time-dependent stream join enriches events against whichever reference state is currently available, although the output requires the reference values valid when each event occurred.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'database', 'backend'],
    problem:
        'A processor joins historical user activity, transaction or inventory events with a mutable customer/profile/price table. The contract requires attributes at event time, but the implementation uses the current table contents or nondeterministic cross-stream arrival ordering. Replaying the same events after a profile change then changes historical results.',
    consequences:
        '- Rebuilt historical reports, prices or attribution may drift with later profile updates even though the original input events did not change.\n- Consumers running at different times can produce conflicting derived data from identical event history.',
    detection:
        '- Determine whether the contract requires reference values **at event time** or the current value at processing time. Trace where the join obtains its reference version: latest-state table lookup, CDC history, bitemporal/effective-time table, or versioned snapshot.\n- Replay an event from before a price/profile change both before and after the reference update. Verify the same historical version is selected, including exact validity-boundary timestamps, out-of-order reference updates and late events. Inspect whether the historical versions needed for the replay horizon are retained.\n- Check whether the timestamp denotes the business-valid time or only the database commit/processing time; a timestamped update log is not automatically a valid as-of reference history when retroactive corrections are possible.\n- Prefer this signal to DDIA-023 when the concrete problem is a temporal-join contract, not generic nondeterministic input to a replayable task. Keep BE-010 for a distinct out-of-order projection overwrite.',
    remediation:
        '- Use versioned reference snapshots or a temporal/as-of join with effective timestamps and a defined late-arrival ordering policy when historical semantics are required.\n- Persist enough historical lookup changes for deterministic replay and test both old and new versions around update boundaries.',
    exceptions:
        '- Enriching with deliberately current values is valid for up-to-date personalisation and live notifications.\n- When the reference attributes are immutable or the contract tolerates current-value enrichment, historical versioning is unnecessary.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
