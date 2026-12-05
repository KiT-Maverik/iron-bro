import assert from 'node:assert/strict';
import test from 'node:test';
import { getDonationUrl } from './donationUrl';

test('donation destination is explicitly configured and requires an HTTPS URL', () => {
    assert.equal(getDonationUrl({}), null);
    assert.equal(getDonationUrl({ DONATE_URL: '' }), null);
    assert.equal(getDonationUrl({ DONATE_URL: 'javascript:alert(1)' }), null);
    assert.equal(getDonationUrl({ DONATE_URL: 'http://example.org/donate' }), null);
    assert.equal(getDonationUrl({ DONATE_URL: 'https://user:pass@example.org/donate' }), null);
    assert.equal(getDonationUrl({ DONATE_URL: 'not a URL' }), null);
    assert.equal(getDonationUrl({ DONATE_URL: ' https://example.org/donate ' }), 'https://example.org/donate');
});
