import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSignalSetKind, signalSetKind } from './setKinds.js';

test('FAANG and Big Tech groups do not overlap', () => {
    assert.equal(signalSetKind('company-google'), 'faang');
    assert.equal(signalSetKind('company-meta'), 'faang');
    assert.equal(signalSetKind('company-netflix'), 'faang');
    assert.equal(signalSetKind('company-amazon-aws'), 'faang');
    assert.equal(signalSetKind('company-microsoft'), 'big-tech');
    assert.equal(signalSetKind('company-openai'), 'big-tech');
});

test('books, legends and standards are separate classifications', () => {
    assert.equal(signalSetKind('clean-code-2e'), 'book');
    assert.equal(signalSetKind('unclebob-signals'), 'legend');
    assert.equal(signalSetKind('source-wcag'), 'standard');
    assert.equal(signalSetKind('brand-new-set'), 'other');
    assert.equal(parseSignalSetKind('community'), 'community');
    assert.equal(parseSignalSetKind(['faang', 'big-tech']), 'all');
});
