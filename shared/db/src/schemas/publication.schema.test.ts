import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PublicationInput_Schema, PublicationSeed_Schema } from './publication.schema.js';

const article = {
    type: 'article' as const,
    title: 'Secure programming analysis',
    url: 'https://example.org/research',
};

test('publication input accepts a book without URL and a normal article source', () => {
    assert.equal(PublicationInput_Schema.safeParse({ type: 'book', title: 'Print reference' }).success, true);
    assert.equal(PublicationInput_Schema.safeParse(article).success, true);
    assert.equal(PublicationSeed_Schema.safeParse({ ...article, slug: 'secure-programming' }).success, true);
});

test('publication input never accepts caller-owned IDs or invalid slugs', () => {
    assert.equal(
        PublicationInput_Schema.safeParse({ ...article, id: '00000000-0000-4000-8000-000000000001' }).success,
        false,
    );
    assert.equal(PublicationSeed_Schema.safeParse({ ...article, slug: 'Bad Slug' }).success, false);
});

test('publication input rejects unsafe URLs, invalid year and oversized metadata', () => {
    for (const url of ['javascript:alert(1)', 'https://user:secret@example.org/research']) {
        assert.equal(PublicationInput_Schema.safeParse({ ...article, url }).success, false);
    }
    assert.equal(PublicationInput_Schema.safeParse({ ...article, year: 0 }).success, false);
    assert.equal(PublicationInput_Schema.safeParse({ ...article, year: 10000 }).success, false);
    assert.equal(PublicationInput_Schema.safeParse({ ...article, title: 'x'.repeat(301) }).success, false);
    assert.equal(PublicationInput_Schema.safeParse({ ...article, authors: ['x'.repeat(201)] }).success, false);
    assert.equal(PublicationInput_Schema.safeParse({ ...article, title: 'Text\u0000' }).success, false);
});
