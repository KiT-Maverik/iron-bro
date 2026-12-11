import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProposeSignalPublication_Input_Schema } from '@iron-bro/contracts/mcp';
import { handleProposeSignalPublication } from './proposeSignalPublication';

test('citation submissions fail closed without a verified MCP identity', async () => {
    const input = ProposeSignalPublication_Input_Schema.parse({
        signalId: '11111111-1111-4111-8111-111111111111',
        publication: { type: 'article', title: 'Engineering Patterns', url: 'https://example.com/patterns' },
        relevance: 'This article explicitly describes the same engineering failure mode.',
        attributeToMyAccount: false,
        idempotencyKey: '22222222-2222-4222-8222-222222222222',
    });
    const response = await handleProposeSignalPublication(input);
    assert.equal('isError' in response && response.isError, true);
    assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
});
