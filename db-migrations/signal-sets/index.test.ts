import assert from 'node:assert/strict';
import test from 'node:test';

import { signalSetIndex } from './index.js';

test('signal set slug registry maps all 57 stable seeds to unique UUIDs', () => {
    const entries = Object.entries(signalSetIndex);
    assert.equal(entries.length, 57);
    assert.equal(new Set(entries.map(([slug]) => slug)).size, 57);
    const uuids = entries.map(([, id]) => id);
    assert.equal(new Set(uuids).size, uuids.length);
    for (const [slug, id] of entries) {
        assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }
    assert.equal(signalSetIndex['unclebob-signals'], 'd36f4031-19ca-40d5-aa58-8ab2df6aa14a');
    assert.equal(signalSetIndex['company-google'], '0c1b0b6a-2bae-4574-aec1-4e485e151e08');
});
