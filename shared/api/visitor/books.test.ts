import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listBooks, getBook } from './books';

const book = {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'sample-book',
    title: 'Sample Book',
    authors: ['Example Author'],
    coverUrl: null,
    publicationYear: null,
    signalSetId: '00000000-0000-4000-8000-000000000044',
};
test('public books use canonical unauthenticated routes and strict contracts', async () => {
    const fetcher: typeof fetch = async (input, init) => {
        assert.equal(String(input), 'https://api.example.com/api/visitor/books');
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({ books: [book] }), { status: 200 });
    };
    assert.deepEqual((await listBooks({ baseUrl: 'https://api.example.com', fetcher })).books, [book]);
});
test('book detail is addressed by a validated slug', async () => {
    const fetcher: typeof fetch = async (input) => {
        assert.equal(String(input), 'https://api.example.com/api/visitor/books/sample-book');
        return new Response(
            JSON.stringify({
                ...book,
                subtitle: null,
                description: 'A sample.',
                authorDescription: null,
                url: null,
                isbn: null,
            }),
            { status: 200 },
        );
    };
    assert.equal(
        (await getBook({ slug: 'sample-book' }, { baseUrl: 'https://api.example.com', fetcher })).title,
        'Sample Book',
    );
    assert.throws(() => getBook({ slug: '../x' }));
});
