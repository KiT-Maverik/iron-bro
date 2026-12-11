import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { listSignalSets } from './sets';

test('public signal set directory uses canonical route, no credentials and only summary fields', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.set.index}?limit=8&page=1`,
        );
        assert.equal(init?.credentials, 'omit');
        return new Response(
            JSON.stringify({
                totalCount: 2,
                sets: [
                    {
                        id: '00000000-0000-4000-8000-000000000044',
                        slug: 'clean-code',
                        name: 'Clean Code',
                        description: 'Practices from the book',
                        type: 'book',
                        signalCount: 2,
                        performance: null,
                        categories: ['ARC'],
                        areas: ['backend'],
                        architectureStyles: [],
                        languages: ['typescript'],
                        frameworks: [],
                        runtimes: [],
                        ecosystems: [],
                        tools: [],
                        agentEnvironments: [],
                    },
                    {
                        id: '00000000-0000-4000-8000-000000000099',
                        slug: 'refactoring',
                        name: 'Refactoring techniques',
                        description: null,
                        type: 'other',
                        signalCount: 0,
                        performance: null,
                        categories: [],
                        areas: [],
                        architectureStyles: [],
                        languages: [],
                        frameworks: [],
                        runtimes: [],
                        ecosystems: [],
                        tools: [],
                        agentEnvironments: [],
                    },
                ],
            }),
            { status: 200 },
        );
    };
    const result = await listSignalSets({ baseUrl: 'https://api.example.com', fetcher: fake });
    assert.deepEqual(
        result.sets.map((set) => set.id),
        ['00000000-0000-4000-8000-000000000044', '00000000-0000-4000-8000-000000000099'],
    );
});

test('signal set pagination validates and serializes page and limit', async () => {
    const fake: typeof fetch = async (url) => {
        assert.equal(
            String(url),
            'https://api.example.com' + apiModule.visitor + visitorRoute.set.index + '?limit=4&page=3',
        );
        return new Response(JSON.stringify({ sets: [], totalCount: 12 }), { status: 200 });
    };
    const result = await listSignalSets({ baseUrl: 'https://api.example.com', fetcher: fake }, { limit: 4, page: 3 });
    assert.equal(result.totalCount, 12);
    assert.deepEqual(result.sets, []);
    assert.throws(() => listSignalSets(undefined, { limit: 4, page: -1 }));
});

test('signal set directory serializes independent type, category, area and technology filters', async () => {
    const fake: typeof fetch = async (url) => {
        const parsed = new URL(String(url));
        assert.equal(parsed.pathname, apiModule.visitor + visitorRoute.set.index);
        assert.deepEqual(Object.fromEntries(parsed.searchParams), {
            limit: '4',
            page: '2',
            type: 'book',
            category: 'ARC',
            area: 'backend',
            languages: 'typescript',
            frameworks: 'react',
        });
        return new Response(JSON.stringify({ sets: [], totalCount: 0 }), { status: 200 });
    };
    const result = await listSignalSets(
        { baseUrl: 'https://api.example.com', fetcher: fake },
        {
            limit: 4,
            page: 2,
            type: 'book',
            category: 'ARC',
            area: 'backend',
            languages: 'typescript',
            frameworks: 'react',
        },
    );
    assert.equal(result.totalCount, 0);
    assert.throws(() => listSignalSets(undefined, { type: 'invalid' as 'book' }));
});

test('public set sorting serializes both direction and filters, never authentication', async () => {
    for (const sortBy of ['weight', 'rating', 'performanceScore'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            const fake: typeof fetch = async (url, init) => {
                const params = new URL(String(url)).searchParams;
                assert.deepEqual(Object.fromEntries(params), {
                    limit: '4',
                    page: '2',
                    type: 'book',
                    category: 'ARC',
                    sortBy,
                    sortOrder,
                });
                assert.equal(init?.credentials, 'omit');
                return new Response(JSON.stringify({ sets: [], totalCount: 17 }), { status: 200 });
            };
            const result = await listSignalSets(
                { baseUrl: 'https://api.example.com', fetcher: fake },
                { limit: 4, page: 2, type: 'book', category: 'ARC', sortBy, sortOrder },
            );
            assert.equal(result.totalCount, 17);
        }
    }
    assert.throws(() => listSignalSets(undefined, { sortBy: 'secret' as 'weight' }));
});

test('set directory client serializes multiple values and optional secondary facets', async () => {
    const fake: typeof fetch = async (url) => {
        const params = new URL(String(url)).searchParams;
        assert.equal(params.get('category'), 'AIE,ARC');
        assert.equal(params.get('languages'), 'python,typescript');
        assert.equal(params.get('tools'), 'eslint,prettier');
        assert.equal(params.getAll('tools').length, 1);
        return Response.json({ sets: [], totalCount: 0 });
    };
    await listSignalSets(
        { baseUrl: 'https://api.example.com', fetcher: fake },
        { category: 'ARC,AIE', languages: 'typescript,python', tools: 'prettier,eslint' },
    );
});
