import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicationSeeds } from './index.js';
import { findPublicationIdentityCollisions, normalizePublicationUrl } from './identity.js';

test('the entire importable publication registry has no high-confidence identity collisions', () => {
    assert.deepEqual(findPublicationIdentityCollisions(publicationSeeds), []);
});

test('URL identity ignores transport, www, fragments, ordering, and known tracking parameters', () => {
    assert.equal(
        normalizePublicationUrl('http://www.example.org/guides/agents/?utm_source=agent&b=2&a=1#overview'),
        'https://example.org/guides/agents?a=1&b=2',
    );
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'original',
                type: 'article',
                title: 'Agent guide',
                url: 'http://www.example.org/guides/agents/?utm_campaign=launch#intro',
            },
            {
                slug: 'duplicate',
                type: 'book',
                title: 'Different metadata cannot hide the same source URL',
                url: 'https://example.org/guides/agents',
            },
        ]),
        [{ firstSlug: 'original', secondSlug: 'duplicate', reason: 'normalized-url' }],
    );
});

test('separate query versions and related documentation pages remain distinct', () => {
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'part-one',
                type: 'article',
                title: 'Using the API — Part 1',
                url: 'https://example.org/watch?v=one',
            },
            {
                slug: 'part-two',
                type: 'article',
                title: 'Using the API — Part 2',
                url: 'https://example.org/watch?v=two',
            },
        ]),
        [],
    );
});

test('identical titles on the same site or by the same author are reviewed', () => {
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'original',
                type: 'article',
                title: 'Building reliable agents',
                url: 'https://author.dev/blog/a',
            },
            {
                slug: 'mirror',
                type: 'article',
                title: 'Building Reliable Agents',
                url: 'https://author.dev/blog/b',
            },
        ]),
        [{ firstSlug: 'original', secondSlug: 'mirror', reason: 'same-title-and-origin' }],
    );
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'original',
                type: 'article',
                title: 'Building reliable agents',
                url: 'https://author.dev/blog/a',
                authors: ['Alex Example'],
            },
            {
                slug: 'syndicated',
                type: 'article',
                title: 'Building Reliable Agents',
                url: 'https://publisher.org/post/b',
                authors: ['Alex Example'],
            },
        ]),
        [{ firstSlug: 'original', secondSlug: 'syndicated', reason: 'same-title-and-author' }],
    );
});

test('independent editions and opposite refactoring techniques are not duplicates', () => {
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'first-edition',
                type: 'book',
                title: 'Clean Code (1st Edition)',
                year: 2008,
                authors: ['Robert C. Martin'],
                url: 'https://example.org/books/9780132350884',
            },
            {
                slug: 'second-edition',
                type: 'book',
                title: 'Clean Code (2nd Edition)',
                year: 2025,
                authors: ['Robert C. Martin'],
                url: 'https://example.org/books/9780135398579',
            },
            {
                slug: 'reference-to-value',
                type: 'article',
                title: 'Change Reference to Value',
                url: 'https://refactoring.guru/change-reference-to-value',
            },
            {
                slug: 'value-to-reference',
                type: 'article',
                title: 'Change Value to Reference',
                url: 'https://refactoring.guru/change-value-to-reference',
            },
        ]),
        [],
    );
});

test('the same author can publish multiple independent works', () => {
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'first',
                type: 'article',
                title: 'Avoiding cache stampedes',
                url: 'https://blog.example.org/cache-stampedes',
                authors: ['A. Engineer'],
            },
            {
                slug: 'second',
                type: 'article',
                title: 'Designing retry strategies',
                url: 'https://blog.example.org/retry-strategies',
                authors: ['A. Engineer'],
            },
        ]),
        [],
    );
});

test('identical ISBNs from different retailers point to the same book', () => {
    assert.deepEqual(
        findPublicationIdentityCollisions([
            {
                slug: 'one',
                type: 'book',
                title: 'Example',
                url: 'https://bookstore.org/books/978-0-13-235088-4',
            },
            {
                slug: 'two',
                type: 'book',
                title: 'Another title',
                url: 'https://publisher.org/books/9780132350884',
            },
        ]),
        [{ firstSlug: 'one', secondSlug: 'two', reason: 'same-isbn' }],
    );
});
