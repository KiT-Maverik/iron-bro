import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BookAuthoring_Schema } from './bookAuthoring.schema.js';

const book = {
    title: 'A Philosophy of Software Design',
    url: 'https://example.org/books/software-design',
    signalSetId: '00000000-0000-4000-8000-000000000044',
};

test('book authoring requires only a title, HTTP(S) URL, and UUID set ID', () => {
    assert.equal(BookAuthoring_Schema.safeParse(book).success, true);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'http://example.org/book' }).success, true);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, title: ' ' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: undefined }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, signalSetId: undefined }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, signalSetId: 'legacy-set-id' }).success, false);
    assert.equal(
        BookAuthoring_Schema.safeParse({ ...book, id: '11111111-1111-4111-8111-111111111111' }).success,
        false,
    );
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, authors: ['Example'] }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, slug: 'legacy-slug' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, description: 'Legacy metadata' }).success, false);
});

test('book URLs reject unsafe schemes and malformed HTTP(S) addresses without throwing', () => {
    for (const url of [
        '',
        'javascript:alert(1)',
        'ftp://example.org/book',
        'https://?x',
        'https://#fragment',
        'https:///missing-host',
        'https://example.org/space here',
    ]) {
        assert.equal(BookAuthoring_Schema.safeParse({ ...book, url }).success, false, url);
    }
});
