import { createInterface } from 'node:readline';
import { applyChanges, listPending, previewChanges } from './curator.js';
import { applyRelationshipChanges, listRelationshipChanges, previewRelationshipChanges } from './relationships.js';
import { TABLES } from './schema.js';

const tablesSchema = {
    oneOf: [
        { type: 'string', const: 'all' },
        { type: 'array', items: { type: 'string', enum: [...TABLES] }, minItems: 1, uniqueItems: true },
    ],
};
const inputSchema = (apply: boolean) => ({
    type: 'object',
    properties: {
        tables: tablesSchema,
        ...(apply ? { planId: { type: 'string', pattern: '^[a-f0-9]{64}$' } } : {}),
    },
    required: apply ? ['tables', 'planId'] : ['tables'],
    additionalProperties: false,
});
const tools = [
    {
        name: 'list_pending_changes',
        description: 'List queued JSON operations in explicitly selected tables.',
        inputSchema: inputSchema(false),
    },
    {
        name: 'preview_changes',
        description: 'Read-only validation, diff, dependency check and deterministic plan ID.',
        inputSchema: inputSchema(false),
    },
    {
        name: 'apply_changes',
        description: 'Apply exactly the previewed plan in one PostgreSQL transaction; no delete or drop tools.',
        inputSchema: inputSchema(true),
    },
    {
        name: 'list_relationship_changes',
        description: 'List queued relationship JSON configs (exactly one operation per file).',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
    {
        name: 'preview_relationship_changes',
        description: 'Read-only check of add/replace/delete relationship configs; returns a planId.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
    {
        name: 'apply_relationship_changes',
        description: 'Atomically apply the exact previewed relation changes by planId.',
        inputSchema: {
            type: 'object',
            properties: { planId: { type: 'string', pattern: '^[a-f0-9]{64}
];

function reply(id: string | number | null, result: unknown) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}
function rpcError(id: string | number | null, code: number, message: string) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

async function handle(line: string): Promise<void> {
    let message: {
        id?: string | number | null;
        method?: string;
        params?: { name?: string; arguments?: unknown; protocolVersion?: string };
    };
    try {
        if (line.length > 1024 * 1024) throw new Error('Request exceeds 1 MiB');
        message = JSON.parse(line);
    } catch {
        rpcError(null, -32700, 'Invalid JSON-RPC request');
        return;
    }
    if (!message || typeof message !== 'object' || message.method === undefined) {
        rpcError(message?.id ?? null, -32600, 'Invalid request');
        return;
    }
    if (message.id === undefined) return; // JSON-RPC notification (including notifications/initialized).
    const id = message.id;
    if (message.method === 'initialize') {
        reply(id, {
            protocolVersion: '2025-06-18',
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: 'iron-bro-db-curator', version: '0.1.0' },
        });
    } else if (message.method === 'ping') {
        reply(id, {});
    } else if (message.method === 'tools/list') {
        reply(id, { tools });
    } else if (message.method === 'tools/call') {
        const name = message.params?.name;
        const args = message.params?.arguments;
        try {
            let result: unknown;
            if (name === 'list_pending_changes') result = await listPending(args);
            else if (name === 'preview_changes') result = await previewChanges(args);
            else if (name === 'apply_changes') result = await applyChanges(args);
            else if (name === 'list_relationship_changes') result = await listRelationshipChanges(args);
            else if (name === 'preview_relationship_changes') result = await previewRelationshipChanges(args);
            else if (name === 'apply_relationship_changes') result = await applyRelationshipChanges(args);
            else throw new Error('Unknown tool name: ' + String(name));
            reply(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
        } catch (error) {
            const text = error instanceof Error ? error.message : String(error);
            reply(id, { isError: true, content: [{ type: 'text', text }] });
        }
    } else {
        rpcError(id, -32601, 'Method not found');
    }
}

// stdio only. Never write log messages to stdout; only JSON-RPC protocol packets.
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
let processing = Promise.resolve();
input.on('line', (line) => {
    processing = processing
        .then(() => handle(line))
        .catch((error: unknown) => {
            process.stderr.write('DB Curator: ' + String(error) + '\n');
        });
});
 } },
            required: ['planId'],
            additionalProperties: false,
        },
    },
];

function reply(id: string | number | null, result: unknown) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}
function rpcError(id: string | number | null, code: number, message: string) {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

async function handle(line: string): Promise<void> {
    let message: {
        id?: string | number | null;
        method?: string;
        params?: { name?: string; arguments?: unknown; protocolVersion?: string };
    };
    try {
        if (line.length > 1024 * 1024) throw new Error('Request exceeds 1 MiB');
        message = JSON.parse(line);
    } catch {
        rpcError(null, -32700, 'Invalid JSON-RPC request');
        return;
    }
    if (!message || typeof message !== 'object' || message.method === undefined) {
        rpcError(message?.id ?? null, -32600, 'Invalid request');
        return;
    }
    if (message.id === undefined) return; // JSON-RPC notification (including notifications/initialized).
    const id = message.id;
    if (message.method === 'initialize') {
        reply(id, {
            protocolVersion: '2025-06-18',
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: 'iron-bro-db-curator', version: '0.1.0' },
        });
    } else if (message.method === 'ping') {
        reply(id, {});
    } else if (message.method === 'tools/list') {
        reply(id, { tools });
    } else if (message.method === 'tools/call') {
        const name = message.params?.name;
        const args = message.params?.arguments;
        try {
            let result: unknown;
            if (name === 'list_pending_changes') result = await listPending(args);
            else if (name === 'preview_changes') result = await previewChanges(args);
            else if (name === 'apply_changes') result = await applyChanges(args);
            else throw new Error('Unknown tool name: ' + String(name));
            reply(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] });
        } catch (error) {
            const text = error instanceof Error ? error.message : String(error);
            reply(id, { isError: true, content: [{ type: 'text', text }] });
        }
    } else {
        rpcError(id, -32601, 'Method not found');
    }
}

// stdio only. Never write log messages to stdout; only JSON-RPC protocol packets.
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
let processing = Promise.resolve();
input.on('line', (line) => {
    processing = processing
        .then(() => handle(line))
        .catch((error: unknown) => {
            process.stderr.write('DB Curator: ' + String(error) + '\n');
        });
});
