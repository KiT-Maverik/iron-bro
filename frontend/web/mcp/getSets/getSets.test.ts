import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleGetSets } from './getSets';
import { GetSets_Output_Schema } from '@iron-bro/contracts/mcp';

test('get_sets requires verified MCP identity and cannot invent local data', async () => {
    const result = await handleGetSets();
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /MCP_AUTH_REQUIRED/);
});

test('get_sets returns only stable names and IDs', () => {
    assert.deepEqual(GetSets_Output_Schema.parse({sets: [{id:'clean-code', name:'Clean Code'}]}),
        {sets: [{id:'clean-code', name:'Clean Code'}]});
    assert.equal(GetSets_Output_Schema.safeParse({
        sets:[{id:'clean-code', name:'Clean Code', signalIds:['CI-001']}],
    }).success, false);
});
