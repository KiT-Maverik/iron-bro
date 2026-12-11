import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSignalStatistics } from './statistics';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';

test('statistics client validates and uses public credential-free GET', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.statistics('00000000-0000-4000-8000-000000000001')}`,
        );
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({ signalId: '00000000-0000-4000-8000-000000000001', buckets: null }), {
            status: 200,
        });
    };
    const result = await getSignalStatistics(
        { id: '00000000-0000-4000-8000-000000000001' },
        { baseUrl: 'https://api.example.com', fetcher: fake },
    );
    assert.deepEqual(result, { signalId: '00000000-0000-4000-8000-000000000001', buckets: null });
});
