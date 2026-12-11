import { createInterface } from 'node:readline';
import { setContributionAccess } from './accessAdmin.js';

/**
 * Explicitly started, separately credentialed local administrative MCP.
 * Never expose this tool from the ordinary catalog curator server.
 */
if (process.env.DB_CURATOR_ENABLE_ACCESS_ADMIN !== '1')
    throw new Error('Set DB_CURATOR_ENABLE_ACCESS_ADMIN=1 to start the isolated access administrator');

const tools = [
    {
        name: 'set_contribution_access',
        description:
            'Administrative override of contribution access for a verified internal user UUID. High Ground removes a restriction; Ainakin Slopwalker lasts 24 hours.',
        inputSchema: {
            type: 'object',
            properties: {
                userId: { type: 'string', format: 'uuid' },
                mode: { type: 'string', enum: ['the-high-ground', 'ainakin-slopwalker'] },
            },
            required: ['userId', 'mode'],
            additionalProperties: false,
        },
    },
];

function respond(id: string | number | null, result: unknown) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}

async function handle(line: string) {
    let message: {
        id?: string | number | null;
        method?: string;
        params?: { name?: string; arguments?: unknown };
    };
    try {
        if (line.length > 1024 * 1024) throw new Error('Request too large');
        message = JSON.parse(line);
    } catch {
        respond(null, { error: { code: -32700, message: 'Invalid JSON-RPC message' } });
        return;
    }
    if (!message || typeof message !== 'object' || message.method === undefined) {
        process.stdout.write(
            JSON.stringify({
                jsonrpc: '2.0',
                id: message?.id ?? null,
                error: { code: -32600, message: 'Invalid request' },
            }) + '\n',
        );
        return;
    }
    if (message.id === undefined) return;
    const id = message.id;
    if (message.method === 'initialize') {
        respond(id, {
            protocolVersion: '2025-06-18',
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: 'iron-bro-local-access-admin', version: '0.1.0' },
        });
    } else if (message.method === 'ping') {
        respond(id, {});
    } else if (message.method === 'tools/list') {
        respond(id, { tools });
    } else if (message.method === 'tools/call') {
        if (message.params?.name !== 'set_contribution_access') {
            respond(id, { isError: true, content: [{ type: 'text', text: 'Unknown administrative tool' }] });
            return;
        }
        try {
            const result = await setContributionAccess(message.params.arguments);
            respond(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
        } catch (error) {
            respond(id, {
                isError: true,
                content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }],
            });
        }
    } else {
        process.stdout.write(
            JSON.stringify({
                jsonrpc: '2.0',
                id,
                error: { code: -32601, message: 'Method not found' },
            }) + '\n',
        );
    }
}

const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
let processing = Promise.resolve();
input.on('line', (line) => {
    processing = processing
        .then(() => handle(line))
        .catch((error: unknown) => {
            process.stderr.write('Access admin: ' + String(error) + '\n');
        });
});
