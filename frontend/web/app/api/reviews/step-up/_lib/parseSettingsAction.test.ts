import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSettingsAction } from './parseSettingsAction';

const form = (values: Record<string, string>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
};

test('SEC disable preserves original effective state for compare-and-swap', () => {
    const parsed = parseSettingsAction(
        'safeguard-update',
        form({
            category: 'SEC',
            requireHumanApproval: 'false',
            expectedRequireHumanApproval: 'true',
        }),
    );
    assert.deepEqual(parsed, {
        action: 'safeguard-update',
        payload: {
            category: 'SEC',
            requireHumanApproval: false,
            expectedRequireHumanApproval: true,
        },
    });
});

test('a malformed safeguard checkbox or category cannot become an unchecked false', () => {
    for (const overrides of [
        { requireHumanApproval: '' },
        { requireHumanApproval: '0' },
        { expectedRequireHumanApproval: '' },
        { category: 'INVALID' },
    ]) {
        assert.throws(() =>
            parseSettingsAction(
                'safeguard-update',
                form({
                    category: 'SEC',
                    requireHumanApproval: 'false',
                    expectedRequireHumanApproval: 'true',
                    ...overrides,
                }),
            ),
        );
    }
});

test('only off and 1/4/6/8/12/24 hours can reach automatic preference mutation', () => {
    for (const option of ['off', '1', '4', '6', '8', '12', '24']) {
        const parsed = parseSettingsAction(
            'anonymization-update',
            form({
                autoAnonymizeAfterHours: option,
                expectedAutoAnonymizeAfterHours: 'off',
            }),
        );
        assert.deepEqual(parsed.payload, {
            autoAnonymizeAfterHours: option === 'off' ? null : Number(option),
            expectedAutoAnonymizeAfterHours: null,
        });
    }
    for (const option of ['', '0', '2', '25', '-1', '1.0', 'null', '4hours']) {
        assert.throws(() =>
            parseSettingsAction(
                'anonymization-update',
                form({
                    autoAnonymizeAfterHours: option,
                    expectedAutoAnonymizeAfterHours: 'off',
                }),
            ),
        );
    }
    assert.throws(() =>
        parseSettingsAction(
            'anonymization-update',
            form({
                autoAnonymizeAfterHours: '1',
                expectedAutoAnonymizeAfterHours: '2',
            }),
        ),
    );
});

test('safeguard batches parse exactly the changed categories into a single action-bound OTP payload', () => {
    const updates = [
        { category: 'SEC', requireHumanApproval: false, expectedRequireHumanApproval: true },
        { category: 'CDQ', requireHumanApproval: true, expectedRequireHumanApproval: false },
    ];
    const parsed = parseSettingsAction('safeguards-update', form({ updates: JSON.stringify({ updates }) }));
    assert.deepEqual(parsed, {
        action: 'safeguards-update',
        payload: { updates },
    });
    for (const invalid of [
        [],
        [updates[0], updates[0]],
        [{ ...updates[0], requireHumanApproval: true }],
        [{ ...updates[0], category: 'INVALID' }],
        [{ ...updates[0], requireHumanApproval: 'false' }],
    ]) {
        assert.throws(() =>
            parseSettingsAction('safeguards-update', form({ updates: JSON.stringify({ updates: invalid }) })),
        );
    }
    assert.throws(() => parseSettingsAction('safeguards-update', form({ updates: '{not-json' })));
});
