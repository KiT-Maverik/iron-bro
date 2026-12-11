import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listSignals } from './listSignals';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';

test('listSignals uses the central visitor route and validated query', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.index}?category=EFC&sortBy=publishedAt&sortOrder=desc&limit=8`,
        );
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({ signals: [], nextCursor: null, totalCount: 0 }), { status: 200 });
    };
    assert.deepEqual(await listSignals({ category: 'EFC' }, { baseUrl: 'https://api.example.com', fetcher: fake }), {
        signals: [],
        nextCursor: null,
        totalCount: 0,
    });
});

test('listSignals supports set-only and category/set intersection without passing other query values', async () => {
    const requests: string[] = [];
    const fake: typeof fetch = async (url) => {
        requests.push(String(url));
        return new Response(JSON.stringify({ signals: [], nextCursor: null, totalCount: 0 }), { status: 200 });
    };
    await listSignals(
        { setId: '00000000-0000-4000-8000-000000000044' },
        { baseUrl: 'https://api.example.com', fetcher: fake },
    );
    await listSignals(
        { setId: '00000000-0000-4000-8000-000000000044', category: 'ARC' },
        { baseUrl: 'https://api.example.com', fetcher: fake },
    );
    assert.equal(
        requests[0],
        'https://api.example.com/api/visitor/signals?setId=00000000-0000-4000-8000-000000000044&sortBy=publishedAt&sortOrder=desc&limit=8',
    );
    assert.equal(
        requests[1],
        'https://api.example.com/api/visitor/signals?category=ARC&setId=00000000-0000-4000-8000-000000000044&sortBy=publishedAt&sortOrder=desc&limit=8',
    );
    await listSignals({ area: 'mcp' }, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.equal(
        requests[2],
        'https://api.example.com/api/visitor/signals?area=mcp&sortBy=publishedAt&sortOrder=desc&limit=8',
    );
    await listSignals({}, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.equal(requests[3], 'https://api.example.com/api/visitor/signals?sortBy=publishedAt&sortOrder=desc&limit=8');
});

test('listSignals serializes selected technology facets without inventing All filters', async () => {
    const requests: string[] = [];
    const fake: typeof fetch = async (url) => {
        requests.push(String(url));
        return new Response(JSON.stringify({ signals: [], nextCursor: null, totalCount: 0 }), { status: 200 });
    };
    const options = { baseUrl: 'https://api.example.com', fetcher: fake };
    await listSignals({ category: 'AIE', languages: 'typescript', frameworks: 'react', tools: 'eslint' }, options);
    await listSignals({ category: 'AIE' }, options);
    assert.ok(requests[0].includes('languages=typescript&frameworks=react&tools=eslint'));
    assert.equal(
        requests[1],
        'https://api.example.com/api/visitor/signals?category=AIE&sortBy=publishedAt&sortOrder=desc&limit=8',
    );
});

test('legacy deployed catalog responses without totalCount remain readable during rollout', async () => {
    const legacyFetcher: typeof fetch = async () =>
        new Response(JSON.stringify({ signals: [], nextCursor: null }), { status: 200 });

    const result = await listSignals(
        { category: 'AIE' },
        {
            baseUrl: 'https://api.example.com',
            fetcher: legacyFetcher,
        },
    );
    assert.deepEqual(result, { signals: [], nextCursor: null });
    assert.equal(result.totalCount, undefined);
});

test('catalog still validates totalCount when backend supplies it', async () => {
    const badFetcher: typeof fetch = async () =>
        new Response(JSON.stringify({ signals: [], nextCursor: null, totalCount: '12' }), { status: 200 });
    await assert.rejects(
        listSignals(
            { category: 'AIE' },
            {
                baseUrl: 'https://api.example.com',
                fetcher: badFetcher,
            },
        ),
        /expected number/i,
    );
});

test('listSignals serializes an explicit page and size for shareable catalog links', async () => {
    const requests: string[] = [];
    const fake: typeof fetch = async (url) => {
        requests.push(String(url));
        return new Response(JSON.stringify({ signals: [], nextCursor: null, totalCount: 0 }), { status: 200 });
    };
    await listSignals({ category: 'AIE', page: 195, limit: 12 }, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.equal(
        requests[0],
        'https://api.example.com/api/visitor/signals?category=AIE&sortBy=publishedAt&sortOrder=desc&limit=12&page=195',
    );
});

test('signal API client normalizes oversized and unsupported limits to eight', async () => {
    const requests: string[] = [];
    const fake: typeof fetch = async (url) => {
        requests.push(String(url));
        return Response.json({ signals: [], nextCursor: null, totalCount: 0 });
    };
    for (const limit of [10, 50, 10000, -1]) {
        await listSignals({ limit }, { baseUrl: 'https://api.example.com', fetcher: fake });
    }
    assert.ok(requests.every((url) => url.endsWith('?sortBy=publishedAt&sortOrder=desc&limit=8')));
});

test('public list serializes all score sort modes and defaults to newest-first', async () => {
    const urls: string[] = [];
    const fake: typeof fetch = async (url) => {
        urls.push(String(url));
        return Response.json({ signals: [], nextCursor: null, totalCount: 0 });
    };
    for (const sortBy of ['weight', 'rating', 'performanceScore', 'consensusScore', 'publishedAt'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            await listSignals(
                { category: 'ARC', sortBy, sortOrder, page: 3, limit: 4 },
                { baseUrl: 'https://api.example.com', fetcher: fake },
            );
            assert.ok(urls.at(-1)?.includes('sortBy=' + sortBy + '&sortOrder=' + sortOrder + '&limit=4&page=3'));
        }
    }
    await listSignals({}, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.equal(urls.at(-1), 'https://api.example.com/api/visitor/signals?sortBy=publishedAt&sortOrder=desc&limit=8');
});

test('catalog client retains public card metrics and safely defaults missing snapshots to null', async () => {
    const sample = {
        id: '00000000-0000-4000-8000-000000000017',
        slug: 'test-card-signal',
        index: 17,
        code: 'AIE-017',
        name: 'Sample Signal',
        summary: 'A published test signal.',
        source: 'ai',
        category: 'AIE',
        areas: [],
        architectureStyles: [],
        languages: [],
        frameworks: [],
    };
    const scores = { weight: 20, rating: 1.234, performanceScore: -0.123, consensusScore: null };
    const fake: typeof fetch = async () =>
        Response.json({
            signals: [
                { ...sample, performance: { served: 45500, scores } },
                { ...sample, id: '00000000-0000-4000-8000-000000000018', slug: 'legacy-card-signal' },
            ],
            nextCursor: null,
            totalCount: 2,
        });
    const result = await listSignals({}, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.deepEqual(result.signals[0]?.performance, { served: 45500, scores });
    assert.equal(result.signals[1]?.performance, null);
});

test('multi-select catalog client sends one normalized value per facet without changing legacy links', async () => {
    const urls: string[] = [];
    const fake: typeof fetch = async (url) => {
        urls.push(String(url));
        return Response.json({ signals: [], nextCursor: null, totalCount: 0 });
    };
    const opts = { baseUrl: 'https://api.example.com', fetcher: fake };
    await listSignals({ category: 'ARC,AIE,AIE', languages: 'typescript,python', page: 2 }, opts);
    await listSignals({ languages: 'typescript' }, opts);
    const first = new URL(urls[0]!).searchParams;
    assert.equal(first.get('category'), 'AIE,ARC');
    assert.equal(first.get('languages'), 'python,typescript');
    assert.equal(first.getAll('languages').length, 1);
    assert.equal(first.get('page'), '2');
    assert.equal(new URL(urls[1]!).searchParams.get('languages'), 'typescript');
});
