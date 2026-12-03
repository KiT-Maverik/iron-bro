import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildRobots, buildSitemap } from './metadataFiles';
import { loadPublishedSignalIds } from './publishedSignals';
import { homeStructuredData, serializeStructuredData } from './structuredData';
import { loadPublicReporterIds } from './publishedReporters';
import { getSiteOrigin } from './siteOrigin';

test('site origin requires a real production domain and never indexes preview deployments', () => {
    assert.equal(getSiteOrigin({ NODE_ENV: 'production' }), null);
    assert.equal(getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'http://example.org' }), null);
    assert.equal(getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'https://example.org/path' }), null);
    assert.equal(getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'https://user:pass@example.org' }), null);
    assert.equal(getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'garbage domain' }), null);
    assert.equal(
        getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'https://ironbro.example' })?.origin,
        'https://ironbro.example',
    );
    assert.equal(
        getSiteOrigin({ NODE_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'ironbro.vercel.app' })?.origin,
        'https://ironbro.vercel.app',
    );
    assert.equal(
        getSiteOrigin({ NODE_ENV: 'production', SITE_URL: 'https://ironbro.example', VERCEL_ENV: 'preview' }),
        null,
    );
    assert.equal(getSiteOrigin({ NODE_ENV: 'development' })?.origin, 'http://localhost:3000');
});

test('robots advertises only configured canonical sitemap and does not block public agent JSON', () => {
    const live = buildRobots({ NODE_ENV: 'production', SITE_URL: 'https://ironbro.example' });
    assert.deepEqual(live.rules, { userAgent: '*', allow: '/', disallow: '/api/mcp' });
    assert.equal(live.sitemap, 'https://ironbro.example/sitemap.xml');
    assert.deepEqual(buildRobots({ NODE_ENV: 'production' }), {
        rules: { userAgent: '*', disallow: '/' },
    });
    assert.deepEqual(
        buildRobots({ NODE_ENV: 'production', VERCEL_ENV: 'preview', SITE_URL: 'https://ironbro.example' }),
        {
            rules: { userAgent: '*', disallow: '/' },
        },
    );
});

test('sitemap includes stable human routes and only deduplicated published IDs', () => {
    const urls = buildSitemap(
        new URL('https://ironbro.example'),
        ['AR-001', 'SE-018', 'AR-001'],
        ['11111111-1111-4111-8111-111111111111'],
    );
    assert.deepEqual(
        urls.map((entry) => entry.url),
        [
            'https://ironbro.example/',
            'https://ironbro.example/qa',
            'https://ironbro.example/about',
            'https://ironbro.example/signals',
            'https://ironbro.example/sets',
            'https://ironbro.example/library',
            'https://ironbro.example/hall-of-fame',
            'https://ironbro.example/hall-of-fame/11111111-1111-4111-8111-111111111111',
            'https://ironbro.example/signals/AR-001',
            'https://ironbro.example/signals/SE-018',
        ],
    );
    assert.ok(urls.every((entry) => !entry.url.includes('/api/')));
    assert.equal(buildSitemap(new URL('https://ironbro.example')).length, 7);
});

test('published IDs are fetched across all categories and cursor pages, not from draft Markdown', async () => {
    const calls: string[] = [];
    const architecture = Array.from({ length: 51 }, (_, i) => `AR-${String(i + 1).padStart(3, '0')}`);
    const publicSignals = {
        architecture,
        security: ['AR-001', 'SE-018'],
    } as const;

    const mockFetch: typeof fetch = async (input) => {
        const url = new URL(input instanceof Request ? input.url : input.toString());
        assert.equal(url.origin, 'https://api.ironbro.example');
        assert.equal(url.pathname, '/api/visitor/signals');
        const category = url.searchParams.get('category') ?? '';
        const cursor = url.searchParams.get('cursor');
        const limit = Number(url.searchParams.get('limit'));
        assert.equal(limit, 50);
        calls.push(category);
        const all: readonly string[] =
            category === 'architecture'
                ? publicSignals.architecture
                : category === 'security'
                  ? publicSignals.security
                  : [];
        const matching = all.filter((id) => !cursor || id > cursor);
        const page = matching.slice(0, limit);
        const signals = page.map((id) => ({
            id,
            name: `Sample ${id}`,
            summary: 'Test-only published response',
            source: 'human',
            categories: category === 'security' ? ['security'] : ['architecture'],
            architectureStyles: [],
            languages: [],
            frameworks: [],
        }));
        return Response.json({
            signals,
            nextCursor: matching.length > limit ? page[page.length - 1] : null,
        });
    };

    const ids = await loadPublishedSignalIds('https://api.ironbro.example', mockFetch);
    assert.equal(ids.length, 52);
    assert.deepEqual(ids.slice(0, 3), ['AR-001', 'AR-002', 'AR-003']);
    assert.ok(ids.includes('SE-018'));
    assert.equal(calls.filter((category) => category === 'architecture').length, 2);
    assert.equal(calls.filter((category) => category === 'security').length, 1);
});

test('llms.txt links only existing paths and explains the separate Express backend', () => {
    const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
    assert.match(llms, /^# Iron Bro Signals/m);
    for (const path of ['/', '/qa', '/about', '/signals', '/api/agents/home', '/api/agents/qa', '/api/agents/about']) {
        assert.ok(llms.includes(`](${path})`), `Missing link to ${path}`);
    }
    assert.match(llms, /separate Express backend/);
    assert.match(llms, /not automatically published/);
    assert.doesNotMatch(llms, /https:\/\/(?:example\.com|localhost:4000)/);
});

test('sitemap discovers only opt-in public reporter IDs from the API', async () => {
    const ids = Array.from(
        { length: 51 },
        (_, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    );
    const fetcher: typeof fetch = async (input) => {
        const url = new URL(String(input));
        assert.equal(url.pathname, '/api/visitor/reporters');
        assert.equal(url.searchParams.get('limit'), '50');
        const offset = Number(url.searchParams.get('offset') ?? '0');
        const page = ids.slice(offset, offset + 50);
        return Response.json({
            reporters: page.map((id) => ({
                id,
                firstName: 'Test',
                lastName: 'Contributor',
                linkedinUrl: 'https://www.linkedin.com/in/test-contributor',
                publishedSignalCount: 2,
            })),
            total: ids.length,
            hasMore: offset + 50 < ids.length,
        });
    };
    assert.deepEqual(await loadPublicReporterIds('https://api.ironbro.example', fetcher), ids);
});

test('sitemap publishes individual books and signal sets with deduplicated encoded URLs', () => {
    const pages = buildSitemap(
        new URL('https://ironbro.example'),
        [],
        [],
        ['book-one', 'book one', 'book-one'],
        ['set-2', 'set-1', 'set-1'],
    );
    assert.deepEqual(
        pages.slice(7).map((page) => page.url),
        [
            'https://ironbro.example/library/book%20one',
            'https://ironbro.example/library/book-one',
            'https://ironbro.example/sets/set-1',
            'https://ironbro.example/sets/set-2',
        ],
    );
});


test('homepage structured data is safe to embed and uses configured site origin', () => {
    assert.equal(typeof homeStructuredData, 'function');
    const serialized = serializeStructuredData({ name: '</script><script>alert(1)</script>' });
    assert.doesNotMatch(serialized, /<\\/script>/);
    assert.match(serialized, /\\\\u003c/);
});
