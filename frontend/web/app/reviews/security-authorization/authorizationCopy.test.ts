import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSafeguardWithholdPrompt } from './authorizationCopy';

const sec = { signalId: 'sec-id', category: 'SEC', name: 'Security hint' };
const cdq = { signalId: 'cdq-id', category: 'CDQ', name: 'Code quality hint' };

test('SEC-only disclosure decline has its category-specific exemption and no ordinary-result warning', () => {
    const copy = buildSafeguardWithholdPrompt('one-issuance', [sec]);
    assert.match(copy, /SEC signal IDs: sec-id/);
    assert.match(copy, /exempt from the ordinary restriction/);
    assert.doesNotMatch(copy, /Other safeguarded signal IDs/);
    assert.doesNotMatch(copy, /a deliberate follow-up can impose/);
});

test('opted-in non-SEC declined reports warn about ordinary withholding before action', () => {
    const copy = buildSafeguardWithholdPrompt('one-issuance', [cdq]);
    assert.match(copy, /Other safeguarded signal IDs: cdq-id/);
    assert.match(copy, /WITHHELD_WARNING/);
    assert.match(copy, /24-hour restriction/);
    assert.match(copy, /without explicit owner consent/);
    assert.match(copy, /leave those checks pending/);
    assert.doesNotMatch(copy, /SEC signal IDs/);
    assert.doesNotMatch(copy, /exempt from the ordinary restriction/);
});

test('mixed-category disclosure decline never conflates SEC with non-SEC', () => {
    const copy = buildSafeguardWithholdPrompt('one-issuance', [sec, cdq]);
    assert.match(copy, /SEC signal IDs: sec-id/);
    assert.match(copy, /Other safeguarded signal IDs: cdq-id/);
    assert.doesNotMatch(copy, /SEC signal IDs: .*cdq-id/);
    assert.match(copy, /No grant or permission to bypass/);
    assert.equal(copy.includes('\\n'), false, 'clipboard instructions should have real line breaks');
    assert.equal(copy.includes(String.fromCharCode(10)), true);
});

test('unverified historical categories never receive a trusted SEC withholding exemption', () => {
    const unknown = { signalId: 'historic-id', category: 'UNKNOWN', name: 'Historical signal (revision unknown)' };
    const copy = buildSafeguardWithholdPrompt('one-issuance', [unknown]);
    assert.match(copy, /Other safeguarded signal IDs: historic-id/);
    assert.match(copy, /WITHHELD_WARNING/);
    assert.doesNotMatch(copy, /SEC signal IDs:/);
});
