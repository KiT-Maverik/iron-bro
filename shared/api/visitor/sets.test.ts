import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apiModule } from '../constants/modules';
import { visitorRoute } from '../routes/visitor.routes';
import { listSignalSets } from './sets';

test('public signal set directory uses canonical route, no credentials and only summary fields', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(String(url), `https://api.example.com${apiModule.visitor}${visitorRoute.set.index}`);
        assert.equal(init?.credentials, 'omit');
        return new Response(
            JSON.stringify({
                sets: [
                    {
                        id: '00000000-0000-4000-8000-000000000044',
                        slug: 'clean-code',
                        name: 'Clean Code',
                        description: 'Practices from the book',
                    },
                    {
                        id: '00000000-0000-4000-8000-000000000099',
                        slug: 'refactoring',
                        name: 'Refactoring techniques',
                        description: null,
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
