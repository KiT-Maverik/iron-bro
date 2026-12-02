import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CreateReporterProfile_Input_Schema } from '@iron-bro/contracts/mcp';
import { handleCreateReporterProfile } from './createReporterProfile';

test('create_reporter_profile refuses unauthenticated profile creation', async () => {
    const input = CreateReporterProfile_Input_Schema.parse({
        firstName: 'Ada',
        lastName: 'Lovelace',
        linkedinUrl: 'https://www.linkedin.com/in/ada-lovelace',
        showOnLeaderboard: false,
    });
    const result = await handleCreateReporterProfile(input);
    assert.equal('isError' in result && result.isError, true);
    assert.match(result.content[0].text, /MCP_AUTH_REQUIRED/);
});
