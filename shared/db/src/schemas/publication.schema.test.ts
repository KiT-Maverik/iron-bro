import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PublicationInput_Schema, PublicationSeed_Schema } from './publication.schema.js';

const article = { type: 'article' as const, title: 'Secure programming analysis', url: 'https://example.org/research' };

test('a source requires only type/title/URL, repository URL is mandatory', () => {
    assert.equal(PublicationInput_Schema.safeParse({ type: 'book', title: 'Print reference' }).success, true);
    assert.equal(PublicationInput_Schema.safeParse(article).success, true);
    assert.equal(PublicationInput_Schema.safeParse({ ...article, type: 'repository' }).success, true);
    assert.equal(PublicationInput_Schema.safeParse({ type: 'repository', title: 'Repository' }).success, false);
    assert.equal(PublicationSeed_Schema.safeParse({ ...article, slug: 'secure-programming' }).success, true);
});
test('source input rejects old bibliographic metadata, caller IDs, unsafe URLs', () => {
    for (const extra of [
        { id: '00000000-0000-4000-8000-000000000001' },
        { year: 2024 },
        { authors: ['Author'] },
        { publisher: 'Publisher' },
    ]) {
        assert.equal(PublicationInput_Schema.safeParse({ ...article, ...extra }).success, false);
    }
    for (const url of ['javascript:alert(1)', 'https://user:secret@example.org/research', 'https://?x']) {
        assert.equal(PublicationInput_Schema.safeParse({ ...article, url }).success, false);
    }
    assert.equal(PublicationSeed_Schema.safeParse({ ...article, slug: 'Bad Slug' }).success, false);
});

test('Source URLs use the same canonical WHATWG identity as the MCP and Curator', () => {
    const source = { type: 'repository' as const, title: 'Canonical repository' };
    assert.equal(
        PublicationInput_Schema.parse({ ...source, url: 'HTTPS://EXAMPLE.ORG:443' }).url,
        'https://example.org/',
    );
    assert.equal(
        PublicationInput_Schema.parse({ ...source, url: 'https://example.org' }).url,
        'https://example.org/',
    );
    assert.equal(
        PublicationInput_Schema.parse({ ...source, url: 'https://example.org/' }).url,
        'https://example.org/',
    );
});
