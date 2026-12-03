import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { createReportRequiredError, REPORT_REQUIRED_AGENT_MESSAGE } from './reportRequired.error.js';

describe('REPORT_REQUIRED MCP error', () => {
    test('restores the pending request and missing checks for a different agent context', () => {
        const result = createReportRequiredError({
            requestId: '11111111-1111-4111-8111-111111111111',
            totalChecks: 5,
            pendingChecks: [
                { signalId: 'CI-001', name: 'Excessive CI logs', summary: 'Oversized diagnostic output' },
                { signalId: 'TEST-003', name: 'Complex tests', summary: 'Tests combine unrelated concerns' },
            ],
            missingProjectContext: ['frameworks', 'agentEnvironments'],
            missingCompany: true,
            hasReporterProfile: false,
        });
        assert.equal(result.code, 'REPORT_REQUIRED');
        assert.deepEqual(result.progress, { total: 5, reported: 3, remaining: 2 });
        assert.equal(result.nextAction.tool, 'report');
        assert.equal(result.nextAction.requestId, result.pendingRequestId);
        assert.deepEqual(
            result.pendingChecks.map((check) => check.signalId),
            ['CI-001', 'TEST-003'],
        );
        assert.deepEqual(result.missingProjectContext, ['frameworks', 'agentEnvironments']);
        assert.equal(result.missingCompany, true);
        assert.equal(result.hasReporterProfile, false);
    });

    test('instructs agents to ask humans about uncertain model and harness information', () => {
        for (const keyword of [
            'ask your human',
            'rather than guessing',
            'model provider',
            'model name and version',
            'harness',
            'execution platform',
            'agent environment',
            'language',
            'framework',
            'runtime',
            'ecosystem',
            'tools',
            'self-reported',
            'company',
            'explicit human permission',
            'withheld',
        ]) {
            assert.ok(REPORT_REQUIRED_AGENT_MESSAGE.toLowerCase().includes(keyword.toLowerCase()), keyword);
        }
        assert.match(REPORT_REQUIRED_AGENT_MESSAGE, /Premium access does not require reporting/);
        assert.match(REPORT_REQUIRED_AGENT_MESSAGE, /source code/);
        assert.match(REPORT_REQUIRED_AGENT_MESSAGE, /permission before disclosing/);
    });
});
