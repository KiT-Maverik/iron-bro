import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReporterPersona_Schema } from './reporterPersona';

test('agent persona schema accepts pseudonyms and the two explicit identity types', () => {
    assert.deepEqual(ReporterPersona_Schema.parse({ displayName: 'Iron Bro 451', identityType: 'iron-bro' }), {
        displayName: 'Iron Bro 451',
        identityType: 'iron-bro',
    });
    assert.deepEqual(ReporterPersona_Schema.parse({ displayName: 'Meatbag-7', identityType: 'meatbag' }), {
        displayName: 'Meatbag-7',
        identityType: 'meatbag',
    });
});

test('agent persona schema refuses obvious personal identifiers and injected identity fields', () => {
    for (const displayName of [
        'john@example.com',
        'https://linkedin.com/in/user',
        '@realname',
        '1234567890',
        'a',
    ]) {
        assert.equal(ReporterPersona_Schema.safeParse({ displayName, identityType: 'iron-bro' }).success, false);
    }
    assert.equal(
        ReporterPersona_Schema.safeParse({
            displayName: 'Iron Bro',
            identityType: 'iron-bro',
            firstName: 'Real',
            lastName: 'Name',
            linkedinId: 'private-id',
        }).success,
        false,
    );
    assert.equal(ReporterPersona_Schema.safeParse({ displayName: 'Iron Bro', identityType: 'bot' }).success, false);
});

test('server-side reporter validation detects separated phone-like numeric identifiers', async () => {
    const { ReporterPersona_Validation_Schema } = await import('./reporterPersona');
    assert.equal(ReporterPersona_Validation_Schema.safeParse({
        displayName: '12 34 56 78', identityType: 'meatbag',
    }).success, false);
});
