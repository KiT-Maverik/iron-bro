import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    WebAnonymizationPreference_UpdateRequest_Schema,
    WebAnonymizationPreference_Response_Schema,
} from './anonymizationPreference';

test('only off and documented delay choices are valid', () => {
    for (const value of [null, 1, 4, 6, 8, 12, 24])
        assert.equal(
            WebAnonymizationPreference_UpdateRequest_Schema.safeParse({
                autoAnonymizeAfterHours: value,
                expectedAutoAnonymizeAfterHours: null,
            }).success,
            true,
        );
    for (const value of [0, 2, 3, 48, -1, '4', undefined])
        assert.equal(
            WebAnonymizationPreference_UpdateRequest_Schema.safeParse({
                autoAnonymizeAfterHours: value,
                expectedAutoAnonymizeAfterHours: null,
            }).success,
            false,
        );
    assert.equal(
        WebAnonymizationPreference_UpdateRequest_Schema.safeParse({
            autoAnonymizeAfterHours: 1,
            expectedAutoAnonymizeAfterHours: null,
            ironbroId: 'other',
        }).success,
        false,
    );
});
test('upcoming schedules are limited to closed reviews', () => {
    const ironbroId = '029ac516-5164-4573-9a2b-e06cf0915d70';
    assert.equal(
        WebAnonymizationPreference_Response_Schema.safeParse({
            ironbroId,
            autoAnonymizeAfterHours: 1,
            upcomingClosedReviews: [
                {
                    reviewSessionId: ironbroId,
                    name: null,
                    status: 'completed',
                    anonymizeAt: '2026-12-09T15:00:00.000Z',
                },
            ],
        }).success,
        true,
    );
    assert.equal(
        WebAnonymizationPreference_Response_Schema.safeParse({
            ironbroId,
            autoAnonymizeAfterHours: null,
            upcomingClosedReviews: [
                { reviewSessionId: ironbroId, name: null, status: 'open', anonymizeAt: '2026-12-09T15:00:00.000Z' },
            ],
        }).success,
        false,
    );
});
