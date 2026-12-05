import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Report_Validation_Schema } from '@iron-bro/contracts/mcp';

import { handleReport } from './report';

const requestId = '11111111-1111-4111-8111-111111111111';

test('report handler fails closed; no synthetic success is returned', async () => {
    const response = await handleReport({
        requestId,
        checks: [],
        projectContext: {
            languages: 'withheld',
            frameworks: 'withheld',
            runtimes: 'withheld',
            ecosystems: 'withheld',
            tools: 'withheld',
            agentEnvironments: 'withheld',
        },
        company: 'withheld',
    });
    assert.equal('isError' in response && response.isError, true);
    assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
});

test('privacy-preserving complete report is valid without invented findings', () => {
    const result = Report_Validation_Schema.safeParse({
        requestId,
        company: 'withheld',
        projectContext: {
            languages: 'withheld',
            frameworks: 'withheld',
            runtimes: 'withheld',
            ecosystems: 'withheld',
            tools: 'withheld',
            agentEnvironments: 'withheld',
        },
        checks: [
            {
                signalId: '00000000-0000-4000-8000-000000000001',
                checkStatus: 'withheld',
                finding: 'withheld',
                userVerdict: 'withheld',
                fixStatus: 'withheld',
                userNote: 'withheld',
                signalFeedback: 'withheld',
            },
        ],
    });
    assert.equal(result.success, true);
});
