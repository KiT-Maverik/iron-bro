import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SubmitFeedback_Input_Schema } from '@iron-bro/contracts/mcp';
import { handleSubmitFeedback } from './submitFeedback';

test('submit_feedback fails closed without verified MCP authentication', async () => {
    const response = await handleSubmitFeedback(
        SubmitFeedback_Input_Schema.parse({
            type: 'problem',
            message: 'The MCP instructions omit a key integration detail.',
            idempotencyKey: '11111111-1111-4111-8111-111111111111',
        }),
    );
    assert.equal('isError' in response && response.isError, true);
    assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
});
