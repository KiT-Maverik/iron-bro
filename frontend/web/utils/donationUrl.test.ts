import assert from 'node:assert/strict';
import test from 'node:test';
import { getDonationUrl } from './donationUrl';

test('donation destination is explicitly configured and requires an HTTPS URL', () => {
    assert.equal(getDonationUrl(''), null);
    assert.equal(getDonationUrl(''), null);
    assert.equal(getDonationUrl('javascript:alert(1)'), null);
    assert.equal(getDonationUrl('http://example.org/donate'), null);
    assert.equal(getDonationUrl('https://user:pass@example.org/donate'), null);
    assert.equal(getDonationUrl('not a URL'), null);
    assert.equal(getDonationUrl(' https://example.org/donate '), 'https://example.org/donate');
});
