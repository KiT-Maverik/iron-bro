import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BookAuthoring_Schema, SignalBookAuthoring_Schema } from './bookAuthoring.schema.js';

const book = {
    title: 'A Philosophy of Software Design',
    url: 'https://example.org/book',
    signalSetId: 'software-design',
};

test('book authoring requires only title, web URL and a linked set', () => {
    assert.equal(BookAuthoring_Schema.safeParse(book).success, true);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, signalSetId: undefined }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, title: ' ' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: undefined }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: null }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, description: 'No longer stored.' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, authors: ['John Ousterhout'] }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, slug: 'software-design' }).success, false);
});

test('book links accept only HTTP(S) URLs', () => {
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'http://example.org/book' }).success, true);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'ftp://example.org/book' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'javascript:alert(1)' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'https://?x' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'https://#fragment' }).success, false);
});

test('a book-signal relation must declare an accepted reason', () => {
    const link = { bookId: '11111111-1111-4111-8111-111111111111', signalId: 'AR-001', relationship: 'derived_from' };
    assert.equal(SignalBookAuthoring_Schema.safeParse(link).success, true);
    assert.equal(SignalBookAuthoring_Schema.safeParse({ ...link, relationship: 'supports' }).success, true);
    assert.equal(SignalBookAuthoring_Schema.safeParse({ ...link, relationship: 'unknown' }).success, false);
    assert.equal(SignalBookAuthoring_Schema.safeParse({ ...link, relationship: undefined }).success, false);
});
