import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { createReportRequiredError } from '@iron-bro/db/safe';
import { ReportRequired_Error_Schema } from '@iron-bro/contracts/mcp';

import { handleGetSignals, reportRequiredToolResult } from './getSignals';

const requestId = '11111111-1111-4111-8111-111111111111';

describe('getSignals', () => {
    test('fails closed until authenticated business logic is implemented', async () => {
        const response = await handleGetSignals({
            category: 'EFC',
            idempotencyKey: '11111111-1111-4111-8111-111111111111',
        });
        assert.equal('isError' in response && response.isError, true);
        assert.match(response.content[0].text, /MCP_AUTH_REQUIRED/);
    });

    test('preserves the canonical REPORT_REQUIRED message and pending review data', () => {
        const pending = createReportRequiredError({
            requestId,
            totalChecks: 3,
            pendingChecks: [
                { signalId: '00000000-0000-4000-8000-000000000001', name: 'Noisy CI', summary: 'Too much CI output' },
                {
                    signalId: '00000000-0000-4000-8000-000000000002',
                    name: 'Unchecked cast',
                    summary: 'Unsafe type cast',
                },
            ],
            missingProjectContext: ['languages', 'agentEnvironments'],
            missingCompany: true,
            hasReporterProfile: true,
        });
        const result = reportRequiredToolResult(pending);
        assert.equal('isError' in result && result.isError, true);
        const decoded = JSON.parse(result.content[0].text) as unknown;
        const payload = ReportRequired_Error_Schema.parse(decoded);
        assert.equal(payload.code, 'REPORT_REQUIRED');
        assert.equal(payload.pendingRequestId, requestId);
        assert.deepEqual(
            payload.pendingChecks.map((item) => item.signalId),
            ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'],
        );
        assert.deepEqual(payload.progress, { total: 3, reported: 1, remaining: 2 });
        assert.deepEqual(payload.missingProjectContext, ['languages', 'agentEnvironments']);
        assert.equal(payload.missingCompany, true);
        assert.equal(payload.hasReporterProfile, true);
        assert.deepEqual(payload.nextAction, { tool: 'report', requestId });
        assert.match(payload.agentInstructions, /permission before disclosing/i);
        assert.match(payload.agentInstructions, /withhold every report value/i);
        assert.match(payload.agentInstructions, /model provider/i);
        assert.match(payload.agentInstructions, /Premium access does not require reporting/i);
        assert.match(payload.agentInstructions, /source code/i);
        assert.match(payload.agentInstructions, /resume reporting/i);
    });
});
