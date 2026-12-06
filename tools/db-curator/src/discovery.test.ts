import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

/**
 * MCP 2025-06-18 Tool.inputSchema requires a JSON Schema object root with
 * type: "object". A general-purpose JSON Schema with a bare top-level oneOf
 * is insufficient for strict MCP tool discovery clients.
 */
const Mcp2025ToolSchema = z
    .object({
        name: z.string().min(1),
        description: z.string().optional(),
        inputSchema: z
            .object({
                type: z.literal('object'),
                properties: z.record(z.string(), z.unknown()).optional(),
                required: z.array(z.string()).optional(),
            })
            .passthrough(),
    })
    .passthrough();

type JsonRpcResponse = {
    id?: string | number | null;
    result?: {
        protocolVersion?: string;
        tools?: unknown[];
    };
    error?: unknown;
};

async function discoverFromStdio(entrypoint: string, extraEnv: Record<string, string> = {}) {
    const child = spawn(process.execPath, ['--import', 'tsx', fileURLToPath(new URL(entrypoint, import.meta.url))], {
        cwd: fileURLToPath(new URL('../', import.meta.url)),
        env: { ...process.env, ...extraEnv },
        stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
        stderr += chunk;
    });
    const output = createInterface({ input: child.stdout, crlfDelay: Infinity });
    const responses: JsonRpcResponse[] = [];
    child.stdin.write(
        JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: {
                protocolVersion: '2025-06-18',
                capabilities: {},
                clientInfo: { name: 'contract-test', version: '1.0.0' },
            },
        }) +
            '\n' +
            JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) +
            '\n' +
            JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) +
            '\n',
    );
    try {
        for await (const line of output) {
            const message = JSON.parse(line) as JsonRpcResponse;
            responses.push(message);
            if (message.id === 2) {
                assert.equal(responses[0]?.id, 1);
                assert.equal(responses[0]?.result?.protocolVersion, '2025-06-18');
                assert.equal(message.error, undefined);
                assert.ok(Array.isArray(message.result?.tools), stderr);
                return message.result.tools;
            }
        }
        throw new Error('MCP server exited before tools/list: ' + stderr);
    } finally {
        output.close();
        child.stdin.destroy();
        child.kill();
    }
}

test(
    'catalog MCP tools/list over stdio advertises valid MCP 2025-06-18 object-root schemas',
    { timeout: 15_000 },
    async () => {
        const tools = await discoverFromStdio('./server.ts');
        assert.equal(tools.length, 8);
        for (const tool of tools) Mcp2025ToolSchema.parse(tool);

        const query = tools.map((tool) => Mcp2025ToolSchema.parse(tool)).find((tool) => tool.name === 'query_entities');
        assert.ok(query);
        assert.equal(query.inputSchema.type, 'object');
        const alternatives = query.inputSchema.oneOf;
        assert.ok(Array.isArray(alternatives));
        assert.deepEqual(
            (alternatives as Array<{ properties: { mode: { const: string } } }>)
                .map((variant) => variant.properties.mode.const)
                .sort(),
            ['generate', 'page'],
        );
    },
);

test('isolated access-admin MCP tools/list also conforms to MCP 2025-06-18', { timeout: 15_000 }, async () => {
    const tools = await discoverFromStdio('./accessAdminServer.ts', {
        DB_CURATOR_ENABLE_ACCESS_ADMIN: '1',
    });
    assert.equal(tools.length, 1);
    assert.equal(Mcp2025ToolSchema.parse(tools[0]).name, 'set_contribution_access');
});
