import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleGetReporterProfile } from './getReporterProfile';

test('get_reporter_profile refuses unverified identity', async () => {
    const result = await handleGetReporterProfile();
    assert.equal('isError' in result && result.isError, true);
    assert.match(result.content[0].text, /MCP_AUTH_REQUIRED/);
});
