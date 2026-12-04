import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetSetsApi_Request_Schema,
    GetSetsApi_Response_Schema,
    type GetSetsApi_Response,
} from '@iron-bro/contracts/api';
import { createMcpRoute } from './createMcpRoute.js';

function buildContractProbe() {
    const app = express();
    app.use(express.json());
    // Inject a known, DB-free successful response through the real generic MCP
    // HTTP adapter; schema validation here is in the TEST, not the hot path.
    app.use(
        mcpApiBase,
        createMcpRoute(
            mcpApiRoutes.getSets,
            GetSetsApi_Request_Schema,
            GetSetsApi_Response_Schema,
            async () =>
                ({
                    sets: [],
                }) satisfies GetSetsApi_Response,
        ),
    );
    return app;
}

test('MCP adapter serializes a successful statically typed response conforming to its shared schema', async () => {
    const result = await supertest(buildContractProbe()).post(mcpApiRoutes.getSets).send({});
    assert.equal(result.status, 200);
    assert.deepEqual(GetSetsApi_Response_Schema.parse(result.body), { sets: [] });
});

test('MCP adapter retains runtime request validation and stable error status', async () => {
    const result = await supertest(buildContractProbe()).post(mcpApiRoutes.getSets).send({ unexpected: 'field' });
    assert.equal(result.status, 400);
    assert.equal(result.body.code, 'INVALID_ARGUMENTS');
});
