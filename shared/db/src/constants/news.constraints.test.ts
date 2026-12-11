import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newsConstraints, newsTextLengthValid } from './news.constraints.js';

test('News limits use Unicode code points, matching PostgreSQL char_length', () => {
    assert.equal(newsTextLengthValid('🤖'.repeat(120), newsConstraints.title), true);
    assert.equal(newsTextLengthValid('🤖'.repeat(121), newsConstraints.title), false);
    assert.equal(newsTextLengthValid('🚀'.repeat(500), newsConstraints.description), true);
    assert.equal(newsTextLengthValid('🚀'.repeat(501), newsConstraints.description), false);
});

test('News cannot consist only of spaces or hide excess size in padding', () => {
    assert.equal(newsTextLengthValid(' ', newsConstraints.title), false);
    assert.equal(newsTextLengthValid(' '.repeat(500) + 'x', newsConstraints.description), false);
    assert.equal(newsTextLengthValid('   Valid news   ', newsConstraints.title), true);
    assert.equal(newsTextLengthValid('', newsConstraints.description), false);
});
