import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleGetSets } from './getSets';
import { GetSets_Output_Schema } from '@iron-bro/contracts/mcp';

test('get_sets requires verified MCP identity and cannot invent local data', async () => {
    const result = await handleGetSets();
    assert.equal('isError' in result && result.isError, true);
    assert.match(result.content[0].text, /MCP_AUTH_REQUIRED/);
});

test('get_sets returns stable identities and nullable descriptions', () => {
    assert.deepEqual(
        GetSets_Output_Schema.parse({
            sets: [
                {
                    id: '00000000-0000-4000-8000-000000000044',
                    slug: 'clean-code',
                    name: 'Clean Code',
                    description: null,
                    type: 'book',
                },
            ],
        }),
        {
            sets: [
                {
                    id: '00000000-0000-4000-8000-000000000044',
                    slug: 'clean-code',
                    name: 'Clean Code',
                    description: null,
                    type: 'book',
                },
            ],
        },
    );
    assert.equal(
        GetSets_Output_Schema.safeParse({
            sets: [
                {
                    id: '00000000-0000-4000-8000-000000000044',
                    slug: 'clean-code',
                    name: 'Clean Code',
                    description: null,
                    type: 'book',
                    signalIds: ['CI-001'],
                },
            ],
        }).success,
        false,
    );
});
