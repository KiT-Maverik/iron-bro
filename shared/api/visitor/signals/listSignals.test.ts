import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listSignals } from './listSignals';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';

test('listSignals uses the central visitor route and validated query', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.index}?category=engineering-efficiency&limit=20`,
        );
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({ signals: [], nextCursor: null }), { status: 200 });
    };
    assert.deepEqual(await listSignals({ category: 'engineering-efficiency' }, { baseUrl: 'https://api.example.com', fetcher: fake }), {
        signals: [],
        nextCursor: null,
    });
});

test('listSignals supports set-only and category/set intersection without passing other query values', async () => {
    const requests: string[] = [];
    const fake: typeof fetch = async (url) => {
        requests.push(String(url));
        return new Response(JSON.stringify({ signals: [], nextCursor: null }), { status: 200 });
    };
    await listSignals({ setId: 'clean-code' }, { baseUrl: 'https://api.example.com', fetcher: fake });
    await listSignals(
        { setId: 'clean-code', category: 'architecture' },
        { baseUrl: 'https://api.example.com', fetcher: fake },
    );
    assert.equal(requests[0], 'https://api.example.com/api/visitor/signals?setId=clean-code&limit=20');
    assert.equal(
        requests[1],
        'https://api.example.com/api/visitor/signals?category=architecture&setId=clean-code&limit=20',
    );
    await listSignals({ area: 'mcp' }, { baseUrl: 'https://api.example.com', fetcher: fake });
    assert.equal(requests[2], 'https://api.example.com/api/visitor/signals?area=mcp&limit=20');
    assert.throws(() => listSignals({}, { baseUrl: 'https://api.example.com', fetcher: fake }));
});
