import assert from 'node:assert/strict';
import { test } from 'node:test';

import { handleGetSignalsPremium } from './getSignalsPremium';

test('premium tool fails closed instead of claiming subscription or issuing signals', async () => {
    const response = await handleGetSignalsPremium({
        category: 'EFC',
        idempotencyKey: '11111111-1111-4111-8111-111111111111',
    });
    assert.equal('isError' in response && response.isError, true);
    assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
});
