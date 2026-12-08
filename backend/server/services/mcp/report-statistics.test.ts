import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    collectDeliveryIncrements,
    collectStatisticIncrements,
    selectUnreportedChecks,
    matchesReportFacet,
    matchesReportedAnswer,
    type ReportedCheck,
} from './report-statistics.js';

const served: ReportedCheck = {
    signalId: '00000000-0000-4000-8000-000000000001',
    checkStatus: 'served',
    finding: null,
    userVerdict: null,
    fixStatus: null,
    userNote: null,
    signalFeedback: null,
};
const withheld: ReportedCheck = {
    signalId: '00000000-0000-4000-8000-000000000001',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
    signalFeedback: 'withheld',
};
const skipped: ReportedCheck = {
    signalId: '00000000-0000-4000-8000-000000000002',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    userNote: 'skipped',
    signalFeedback: 'not-evaluated',
};
const checked: ReportedCheck = {
    signalId: '00000000-0000-4000-8000-000000000001',
    checkStatus: 'checked',
    finding: 'suspected',
    userVerdict: 'confirmed',
    fixStatus: 'fixed',
    userNote: 'private note must not leak',
    signalFeedback: 'ok',
};

const count = (values: ReturnType<typeof collectStatisticIncrements>, parameter: string, value: string) =>
    values.find((item) => item.parameter === parameter && item.value === value)?.count;

test('a newly submitted result increments six dimensions without leaking note text', () => {
    const increments = collectStatisticIncrements([checked]);
    assert.equal(increments.length, 6);
    assert.equal(count(increments, 'userNote', 'provided'), 1);
    assert.equal(count(increments, 'signalFeedback', 'ok'), 1);
    assert.equal(
        increments.some((i) => i.value.includes('private note')),
        false,
    );
    assert.equal(count(increments, 'finding', 'suspected'), 1);
});

test('optional absent user note has no statistics bucket and is not silently withheld', () => {
    const increments = collectStatisticIncrements([{ ...checked, userNote: null }]);
    assert.equal(increments.length, 5);
    assert.equal(
        increments.some((increment) => increment.parameter === 'userNote'),
        false,
    );
});

test('withheld is not skipped and unreported checks are never counted', () => {
    const increments = collectStatisticIncrements([served, withheld, skipped]);
    assert.equal(increments.length, 12);
    assert.equal(
        increments
            .filter((i) => i.signalId === '00000000-0000-4000-8000-000000000001')
            .every((i) => i.value === 'withheld'),
        true,
    );
    assert.equal(count(increments, 'checkStatus', 'skipped'), 1);
    assert.equal(count(increments, 'signalFeedback', 'not-evaluated'), 1);
});

test('signal quality feedback is independent of finding status', () => {
    const increments = collectStatisticIncrements([{ ...skipped, signalFeedback: 'incomplete' }]);
    assert.equal(count(increments, 'signalFeedback', 'incomplete'), 1);
    assert.equal(count(increments, 'finding', 'skipped'), 1);
});

test('wrong signal categorization is reported as a separate feedback statistic', () => {
    const increments = collectStatisticIncrements([{ ...checked, signalFeedback: 'incorrect-classification' }]);
    assert.equal(count(increments, 'signalFeedback', 'incorrect-classification'), 1);
    assert.equal(count(increments, 'finding', 'suspected'), 1);
});

test('same buckets in a batch collapse into one UPSERT value', () => {
    const increments = collectStatisticIncrements([withheld, withheld]);
    assert.equal(increments.length, 6);
    assert.equal(count(increments, 'checkStatus', 'withheld'), 2);
});

test('empty incremental report has no counts', () => {
    assert.deepEqual(collectStatisticIncrements([]), []);
});

test('subsequent reports can only fill missing checks; changes to old answers are ignored', () => {
    const issued = new Map([
        ['00000000-0000-4000-8000-000000000001', { checkStatus: 'checked' }],
        ['00000000-0000-4000-8000-000000000002', { checkStatus: 'served' }],
        ['00000000-0000-4000-8000-000000000003', { checkStatus: 'withheld' }],
    ]);
    const submitted = [
        { signalId: '00000000-0000-4000-8000-000000000001', finding: 'not-found' },
        { signalId: '00000000-0000-4000-8000-000000000002', finding: 'suspected' },
        { signalId: '00000000-0000-4000-8000-000000000003', finding: 'suspected' },
    ];
    assert.deepEqual(selectUnreportedChecks(submitted, issued), [submitted[1]]);
});

test('every successful delivery counts as served, without requiring a report', () => {
    assert.deepEqual(
        collectDeliveryIncrements([
            '00000000-0000-4000-8000-000000000001',
            '00000000-0000-4000-8000-000000000002',
            '00000000-0000-4000-8000-000000000001',
        ]),
        [
            { signalId: '00000000-0000-4000-8000-000000000001', parameter: 'delivery', value: 'served', count: 2 },
            { signalId: '00000000-0000-4000-8000-000000000002', parameter: 'delivery', value: 'served', count: 1 },
        ],
    );
    assert.deepEqual(collectDeliveryIncrements([]), []);
});

test('retries match immutable answers exactly, including withheld and legacy NULL feedback', () => {
    const first = { ...checked, signalFeedbackNote: null };
    assert.equal(matchesReportedAnswer(first, { ...first }), true);
    assert.equal(matchesReportedAnswer(first, { ...first, signalFeedback: 'withheld' }), false);
    assert.equal(matchesReportedAnswer(first, { ...first, finding: 'not-found' }), false);
    assert.equal(matchesReportedAnswer({ ...first, signalFeedback: null }, first), false);
});

test('reordered disclosed technology is idempotent; withheld cannot be changed', () => {
    assert.equal(matchesReportFacet(['typescript', 'javascript'], ['javascript', 'typescript']), true);
    assert.equal(matchesReportFacet('withheld', 'withheld'), true);
    assert.equal(matchesReportFacet('withheld', ['typescript']), false);
    assert.equal(matchesReportFacet(['typescript'], 'withheld'), false);
    assert.equal(matchesReportFacet(['typescript'], ['python']), false);
});

test('historical signalFeedback NULL is not fabricated into a statistic', () => {
    const oldReport = { ...checked, signalFeedback: null };
    const increments = collectStatisticIncrements([oldReport]);
    assert.equal(increments.length, 5);
    assert.equal(
        increments.some((i) => i.parameter === 'signalFeedback'),
        false,
    );
});

test('historical SQL statistic rebuild includes signal-feedback buckets and excludes NULL', () => {
    const sql = readFileSync(
        new URL('../../../../shared/db/scripts/rebuildSignalStatistics.sql', import.meta.url),
        'utf8',
    );
    assert.match(sql, /\('signalFeedback', checks\.signal_feedback\)/);
    assert.match(sql, /dims\.value IS NOT NULL/);
    assert.match(sql, /checks\.check_status <> 'served'/);
    assert.match(sql, /\('delivery', 'served'\)/);
});

test('retries preserve exactly the original per-check model provenance', () => {
    const model = { name: 'GPT-6', evidence: 'agent-attested' } as const;
    const first = {
        ...checked,
        signalFeedbackNote: null,
        modelProvenance: {
            reviewingModel: model,
            codeOrigin: 'unknown' as const,
        },
    };
    assert.equal(matchesReportedAnswer(first, { ...first }), true);
    assert.equal(
        matchesReportedAnswer(first, {
            ...first,
            modelProvenance: {
                reviewingModel: { ...model, name: 'Another Model' },
                codeOrigin: 'unknown',
            },
        }),
        false,
    );
    assert.equal(matchesReportedAnswer(first, { ...first, modelProvenance: null }), false);
    assert.equal(
        matchesReportedAnswer(
            { ...first, modelProvenance: null },
            {
                ...first,
                modelProvenance: undefined,
            },
        ),
        true,
    );
    assert.equal(
        matchesReportedAnswer(first, {
            ...first,
            modelProvenance: {
                codeOrigin: 'unknown',
                reviewingModel: { evidence: 'agent-attested', name: 'GPT-6' },
            },
        }),
        true,
    );
});

test('agent proposition and exact agreement add bounded buckets without fabricated owner opinions', () => {
    const confirmed = { ...checked, agentProposition: 'confirmed' as const };
    const disagree = { ...confirmed, userVerdict: 'false-positive' as const };
    const compared = collectStatisticIncrements([confirmed, disagree]);
    assert.equal(count(compared, 'agentProposition', 'confirmed'), 2);
    assert.equal(count(compared, 'verdictAgreement', 'agree'), 1);
    assert.equal(count(compared, 'verdictAgreement', 'disagree'), 1);
    assert.equal(
        collectStatisticIncrements([{ ...confirmed, userVerdict: 'withheld' }]).some(
            (item) => item.parameter === 'verdictAgreement',
        ),
        false,
    );
    assert.equal(
        collectStatisticIncrements([{ ...confirmed, agentProposition: null }]).some(
            (item) => item.parameter === 'verdictAgreement',
        ),
        false,
    );
    assert.equal(matchesReportedAnswer(confirmed, { ...confirmed, agentProposition: 'false-positive' }), false);
    assert.equal(matchesReportedAnswer(confirmed, { ...confirmed }), true);
    assert.equal(matchesReportedAnswer(checked, { ...checked, agentProposition: null }), true);
});

test('rebuild SQL includes the agent proposition and agreement dimensions', () => {
    const script = readFileSync(
        new URL('../../../../shared/db/scripts/rebuildSignalStatistics.sql', import.meta.url),
        'utf8',
    );
    assert.match(script, /\('agentProposition', checks\.agent_proposition\)/);
    assert.match(script, /\('verdictAgreement', CASE/);
});
