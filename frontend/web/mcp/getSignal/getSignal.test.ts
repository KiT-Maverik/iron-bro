import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetSignalMcp_Input_Schema, GetSignalMcp_Output_Schema } from '@iron-bro/contracts/mcp';
import { handleGetSignal } from './getSignal';

test('get_signal requires verified MCP identity', async () => {
    const result = await handleGetSignal({ id: 'AIE-001' });
    assert.equal('isError' in result && result.isError, true);
    assert.match(result.content[0]!.text, /MCP_AUTH_REQUIRED/);
});

test('get_signal accepts UUID, display code and slug but rejects malformed codes', () => {
    for (const id of [
        '00000000-0000-4000-8000-000000000123',
        'AIE-001',
        'AIE-1',
        'comments-compensating-for-unclear-code',
    ]) {
        assert.equal(GetSignalMcp_Input_Schema.safeParse({ id }).success, true, id);
    }
    for (const id of ['AIE-000', 'ZZZ-001', 'AIE-2147483648', 'AIE-foo', 'AIE-001 extra', '']) {
        assert.equal(GetSignalMcp_Input_Schema.safeParse({ id }).success, false, id);
    }
    assert.equal(GetSignalMcp_Input_Schema.safeParse({ id: 'AIE-001', userId: 'abc' }).success, false);
    assert.equal(GetSignalMcp_Output_Schema.safeParse({ signal: null }).success, false);
});
