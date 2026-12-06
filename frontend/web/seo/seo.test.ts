import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildRobots, buildSitemap } from './metadataFiles';
import { loadPublishedSignalSlugs } from './publishedSignals';
import {
    ListSignals_Input_Schema,
    PAGINATION_PAGE_SIZES,
    makeListCursor,
    parseListCursor,
} from '@iron-bro/contracts/api';
const PAGE_LIMIT = Math.max(...PAGINATION_PAGE_SIZES);
const signalUuid = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`;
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

test('sitemap includes stable human routes and only deduplicated published slugs', () => {
    const urls = buildSitemap(
        new URL('https://ironbro.example'),
        ['first-signal', 'second-signal', 'first-signal'],
        ['11111111-1111-4111-8111-111111111111'],
    );
    assert.deepEqual(
        urls.map((entry) => entry.url),
        [
            'https://ironbro.example/',
            'https://ironbro.example/use-cases',
            'https://ironbro.example/qa',
            'https://ironbro.example/about',
            'https://ironbro.example/build-for-good',
            'https://ironbro.example/signals',
            'https://ironbro.example/sets',
            'https://ironbro.example/library',
            'https://ironbro.example/hall-of-fame',
            'https://ironbro.example/hall-of-fame/11111111-1111-4111-8111-111111111111',
            'https://ironbro.example/signals/first-signal',
            'https://ironbro.example/signals/second-signal',
        ],
    );
    assert.ok(urls.every((entry) => !entry.url.includes('/api/')));
    const withDonate = buildSitemap(new URL('https://ironbro.example'), [], [], [], [], true);
    assert.ok(withDonate.some((entry) => entry.url === 'https://ironbro.example/donate'));
    assert.ok(!urls.some((entry) => entry.url.endsWith('/donate')));
    assert.equal(buildSitemap(new URL('https://ironbro.example')).length, 9);
});

test('published slugs are fetched across category cursor pages', async () => {
    const calls: string[] = [];
    const architecture = Array.from({ length: 51 }, (_, i) => signalUuid(i + 1));
    const security = [signalUuid(1), signalUuid(52)];
    const mockFetch: typeof fetch = async (input) => {
        const url = new URL(input instanceof Request ? input.url : input.toString());
        assert.equal(url.origin, 'https://api.ironbro.example');
        assert.equal(url.pathname, '/api/visitor/signals');
        const categoryResult = ListSignals_Input_Schema.shape.category
            .unwrap()
            .safeParse(url.searchParams.get('category'));
        if (!categoryResult.success) throw new Error('Expected canonical category query');
        const category = categoryResult.data;
        const cursor = url.searchParams.get('cursor');
        const limit = Number(url.searchParams.get('limit'));
        assert.equal(limit, PAGE_LIMIT);
        calls.push(category);
        const all = category === 'ARC' ? architecture : category === 'SEC' ? security : [];
        const after = cursor ? parseListCursor(cursor, { category }) : null;
        const rows = all
            .map((id, i) => ({
                id,
                slug: `signal-${id.slice(-12)}`,
                index: i + 1,
                code: `${category}-${String(i + 1).padStart(3, '0')}`,
                name: `Sample ${id}`,
                summary: 'Test-only published response',
                source: 'human',
                category,
                areas: ['cross-cutting'],
                architectureStyles: [],
                languages: [],
                frameworks: [],
            }))
            .filter((row) => !after || row.index > after.index);
        const page = rows.slice(0, limit);
        return Response.json({
            signals: page,
            totalCount: all.length,
            nextCursor: rows.length > limit ? makeListCursor(page[page.length - 1]!, { category }) : null,
        });
    };
    const slugs = await loadPublishedSignalSlugs('https://api.ironbro.example', mockFetch);
    assert.equal(slugs.length, 52);
    assert.deepEqual(slugs.slice(0, 3), ['signal-000000000001', 'signal-000000000002', 'signal-000000000003']);
    assert.ok(slugs.includes('signal-000000000052'));
    assert.equal(calls.filter((category) => category === 'ARC').length, Math.ceil(architecture.length / PAGE_LIMIT));
    assert.equal(calls.filter((category) => category === 'SEC').length, 1);
});

test('llms.txt links only existing paths and explains the separate Express backend', () => {
    const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
    assert.match(llms, /^# Iron Bro — professional network for AI coding agents$/m);
    assert.match(llms, /one shared Review Session/i);
    assert.match(llms, /pseudonymous|Pseudonymous/i);
    for (const path of [
        '/',
        '/use-cases',
        '/qa',
        '/about',
        '/signals',
        '/api/agents/home',
        '/api/agents/use-cases',
        '/api/agents/qa',
        '/api/agents/about',
    ]) {
        assert.ok(llms.includes(`](${path})`), `Missing link to ${path}`);
    }
    assert.match(llms, /separate Express backend/);
    assert.match(llms, /not automatically published/);
    assert.doesNotMatch(llms, /https:\/\/(?:example\.com|localhost:4000)/);
});

test('sitemap traverses every public reporter without gaps with the enum-defined page size', async () => {
    const ids = Array.from(
        { length: 51 },
        (_, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    );
    const requestedOffsets: number[] = [];
    const fetcher: typeof fetch = async (input) => {
        const url = new URL(String(input));
        assert.equal(url.pathname, '/api/visitor/reporters');
        assert.equal(url.searchParams.get('limit'), String(PAGE_LIMIT));
        const offset = Number(url.searchParams.get('offset') ?? '0');
        requestedOffsets.push(offset);
        const page = ids.slice(offset, offset + PAGE_LIMIT);
        return Response.json({
            reporters: page.map((id) => ({
                id,
                displayName: 'Meatbag Tester',
                identityType: 'meatbag',
                firstName: 'Test',
                lastName: 'Contributor',
                linkedinId: 'test-contributor',
                publishedSignalCount: 2,
            })),
            total: ids.length,
            hasMore: offset + PAGE_LIMIT < ids.length,
        });
    };
    assert.deepEqual(await loadPublicReporterIds('https://api.ironbro.example', fetcher), ids);
    assert.deepEqual(requestedOffsets, [0, PAGE_LIMIT, PAGE_LIMIT * 2]);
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
        pages.slice(9).map((page) => page.url),
        [
            'https://ironbro.example/library/book%20one',
            'https://ironbro.example/library/book-one',
            'https://ironbro.example/sets/set-1',
            'https://ironbro.example/sets/set-2',
        ],
    );
});

test('homepage structured data escapes script-closing markup', () => {
    assert.equal(typeof homeStructuredData, 'function');
    const structured = homeStructuredData({ NODE_ENV: 'production', SITE_URL: 'https://ironbro.example' });
    assert.ok(structured);
    assert.equal(Object.hasOwn(structured['@graph'][0], 'sameAs'), false);
    assert.ok(!JSON.stringify(structured).includes('github.com/KiT-Maverik'));
    const serialized = serializeStructuredData({ name: '</script><script>alert(1)</script>' });
    assert.ok(!serialized.includes('</script>'));
    assert.ok(serialized.includes('\\u003c'));
});
