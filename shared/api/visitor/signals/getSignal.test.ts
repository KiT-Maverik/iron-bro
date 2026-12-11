import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSignal } from './getSignal';
import { apiModule } from '../../constants/modules';
import { visitorRoute } from '../../routes/visitor.routes';

test('getSignal encodes the ID through the shared route generator', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.getById('00000000-0000-4000-8000-000000000123')}`,
        );
        assert.equal(init?.credentials, 'omit');
        return new Response(JSON.stringify({}), { status: 404 });
    };
    await assert.rejects(
        getSignal(
            { id: '00000000-0000-4000-8000-000000000123' },
            { baseUrl: 'https://api.example.com', fetcher: fake },
        ),
    );
});

test('getSignal accepts a category-index code as a public identifier', async () => {
    const fake: typeof fetch = async (url) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.getById('AIE-001')}`,
        );
        return new Response(JSON.stringify({}), { status: 404 });
    };
    await assert.rejects(getSignal({ id: 'AIE-001' }, { baseUrl: 'https://api.example.com', fetcher: fake }));
});

test('getSignal accepts an editorial slug as a public identifier', async () => {
    const fake: typeof fetch = async (url) => {
        assert.equal(
            String(url),
            `https://api.example.com${apiModule.visitor}${visitorRoute.signal.getById('comments-compensating-for-unclear-code')}`,
        );
        return new Response(JSON.stringify({}), { status: 404 });
    };
    await assert.rejects(
        getSignal(
            { id: 'comments-compensating-for-unclear-code' },
            { baseUrl: 'https://api.example.com', fetcher: fake },
        ),
    );
});
