import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { ReportApi_Request_Schema } from '@iron-bro/contracts/api';

const key = 'a'.repeat(64);
let createApp: typeof createAppType;

before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = key;
    ({ createApp } = await import('../../../app.js'));
});

test('report refuses untrusted HTTP callers', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.report).send({});
    assert.equal(response.status, 401);
});

test('report rejects malformed arguments before database work', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.report)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
        .send({ requestId: 'not-a-uuid', checks: [] });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});

test('HTTP transport rejects missing required disclosure fields before database access', async () => {
    const valid = {
        requestId: '11111111-1111-4111-8111-111111111111',
        checks: [],
        projectContext: {
            languages: 'withheld',
            frameworks: 'withheld',
            runtimes: 'withheld',
            ecosystems: 'withheld',
            tools: 'withheld',
            agentEnvironments: 'withheld',
        },
    };
    assert.equal(ReportApi_Request_Schema.safeParse(valid).success, true);
    const cases = [
        { ...valid, company: 'ACME' },
        { ...valid, projectContext: undefined },
        { ...valid, projectContext: { languages: 'withheld' } },
    ];
    for (const input of cases) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.report)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
            .send(input);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
    for (const field of ['userNote', 'signalFeedbackNote']) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.report)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
            .send({
                ...valid,
                checks: [
                    {
                        signalId: '00000000-0000-4000-8000-000000000001',
                        checkStatus: 'skipped',
                        finding: 'skipped',
                        userVerdict: 'skipped',
                        fixStatus: 'skipped',
                        signalFeedback: 'not-evaluated',
                        [field]: 'private old note',
                    },
                ],
            });
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'REPORT_FIELDS_REMOVED');
        assert.deepEqual(response.body.details.fields, [`checks[0].${field}`]);
        assert.doesNotMatch(JSON.stringify(response.body), /private old note/);
    }
});

test('HTTP schema accepts genuine per-check provenance and rejects internal model names', () => {
    const base = {
        requestId: '11111111-1111-4111-8111-111111111111',
        projectContext: {
            languages: ['brand-new-language'],
            frameworks: [],
            runtimes: [],
            ecosystems: [],
            tools: [],
            agentEnvironments: [],
        },
    };
    const check = {
        signalId: '00000000-0000-4000-8000-000000000001',
        checkStatus: 'checked',
        finding: 'not-found',
        userVerdict: 'skipped',
        fixStatus: 'skipped',
        signalFeedback: 'not-evaluated',
        modelProvenance: { reviewingModel: { name: 'GPT-6', evidence: 'agent-attested' }, codeOrigin: 'unknown' },
    };
    assert.equal(ReportApi_Request_Schema.safeParse({ ...base, checks: [check] }).success, true);
    assert.equal(
        ReportApi_Request_Schema.safeParse({
            ...base,
            checks: [
                {
                    ...check,
                    modelProvenance: {
                        reviewingModel: {
                            name: 'internal/project-model',
                            evidence: 'agent-attested',
                        },
                    },
                },
            ],
        }).success,
        false,
    );
});
