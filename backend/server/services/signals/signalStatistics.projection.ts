import {
    SignalStatistics_Schema,
    type GetSignalStatistics_Output,
    type SignalStatistics,
} from '@iron-bro/contracts/api';

/** Pure adapter from flat aggregate rows to the canonical public detail shape. */
export function organizeSignalStatistics(
    source: Pick<GetSignalStatistics_Output, 'available' | 'buckets'>,
): SignalStatistics {
    const metrics: Record<
        'delivery' | 'checkStatus' | 'finding' | 'userVerdict' | 'fixStatus' | 'userNote' | 'signalFeedback',
        Record<string, number>
    > = {
        delivery: {},
        checkStatus: {},
        finding: {},
        userVerdict: {},
        fixStatus: {},
        userNote: {},
        signalFeedback: {},
    };

    if (source.available) {
        for (const { parameter, value, count } of source.buckets) {
            metrics[parameter][value] = count;
        }
    }
    // This validates the known enum values as well as excluding arbitrary free text.
    return SignalStatistics_Schema.parse({ available: source.available, ...metrics });
}
