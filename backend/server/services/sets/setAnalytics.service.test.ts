import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignalSetStatistics_Schema } from '@iron-bro/contracts/api';
import {
    MIN_PUBLIC_STATISTICS_BUCKET_COUNT,
    MIN_PUBLIC_STATISTICS_DELIVERIES,
    MIN_PUBLIC_STATISTICS_VERDICTS_FOR_RATE,
} from '../../constants/statistics.constants.js';

test('public set statistics are nullable as a whole, with individually suppressed buckets', () => {
    const statistics = {
        setDeliveries: 12,
        memberPerformance: {
            delivery: { served: 30 },
            checkStatus: { checked: 22 },
            finding: {},
            userVerdict: {},
            agentProposition: {},
            verdictAgreement: {},
            fixStatus: {},
            userNote: {},
            signalFeedback: {},
        },
        scores: { weight: -2.5, rating: -0.125, performanceScore: -0.2, concordance: null },
        issuedChecks: 30,
        checked: 14,
        suspected: 8,
        confirmed: null,
        falsePositive: null,
        confirmationRate: null,
    };
    assert.deepEqual(SignalSetStatistics_Schema.parse(statistics), statistics);
    assert.equal(SignalSetStatistics_Schema.nullable().parse(null), null);
    assert.equal(SignalSetStatistics_Schema.safeParse({ ...statistics, available: false }).success, false);
    assert.equal(SignalSetStatistics_Schema.safeParse({ ...statistics, confirmed: -1 }).success, false);
    assert.equal(
        SignalSetStatistics_Schema.safeParse({ ...statistics, scores: { ...statistics.scores, rating: NaN } }).success,
        false,
    );
});

test('public delivery and privacy thresholds are defined centrally', () => {
    assert.equal(MIN_PUBLIC_STATISTICS_DELIVERIES, 10);
    assert.equal(MIN_PUBLIC_STATISTICS_BUCKET_COUNT, 5);
    assert.equal(MIN_PUBLIC_STATISTICS_VERDICTS_FOR_RATE, 20);
});
