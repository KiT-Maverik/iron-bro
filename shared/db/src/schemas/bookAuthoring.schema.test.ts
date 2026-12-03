import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BookAuthoring_Schema } from './bookAuthoring.schema.js';

const book = {
    slug: 'a-philosophy-of-software-design',
    title: 'A Philosophy of Software Design',
    description: 'Principles for managing software complexity.',
    authors: ['John Ousterhout'],
    signalSetId: '00000000-0000-4000-8000-000000000044',
};

test('book authoring requires a set, title, slug, description and authors', () => {
    assert.equal(BookAuthoring_Schema.safeParse(book).success, true);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, signalSetId: undefined }).success, false);
    assert.equal(
        BookAuthoring_Schema.safeParse({ ...book, id: '11111111-1111-4111-8111-111111111111' }).success,
        false,
    );
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, createdAt: new Date() }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, authors: [] }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, authors: [' '] }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, slug: '../unsafe' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, description: ' ' }).success, false);
});

test('web URLs are validated rather than accepting arbitrary schemes', () => {
    assert.equal(
        BookAuthoring_Schema.safeParse({
            ...book,
            coverUrl: 'https://example.org/cover.png',
            url: 'https://example.org/book',
        }).success,
        true,
    );
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, coverUrl: 'javascript:alert(1)' }).success, false);
    assert.equal(BookAuthoring_Schema.safeParse({ ...book, url: 'ftp://example.org/book' }).success, false);
});
