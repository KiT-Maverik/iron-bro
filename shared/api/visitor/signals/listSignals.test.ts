import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listSignals } from './listSignals';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';

test('listSignals uses the central visitor route and validated query', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.index}?category=ci&limit=20`);
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({signals:[], nextCursor:null}), {status:200});
    };
    assert.deepEqual(await listSignals({category:'ci'}, {baseUrl:'https://api.example.com',fetcher:fake}),
        {signals:[], nextCursor:null});
});
