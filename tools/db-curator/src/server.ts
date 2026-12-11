import { createInterface } from 'node:readline';
import { applyChanges, listPending, previewChanges } from './curator.js';
import { getEntity } from './getEntity.js';
import { INDEX_TABLES } from './indexes.schema.js';
import { queryEntities } from './query.js';
import { formatToolResponse, MAX_MCP_PAGE_RESPONSE_BYTES } from './rpc.js';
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
        description: 'Apply exactly the previewed plan in one PostgreSQL transaction.',
        inputSchema: inputSchema(true),
    },
    {
        name: 'query_entities',
        description:
            'Generate named catalog snapshots or page through an existing snapshot using a portable cursor. mode=generate writes files; mode=page returns bounded entity data with nextCursor.',
        inputSchema: {
            type: 'object',
            oneOf: [
                {
                    type: 'object',
                    properties: {
                        mode: { type: 'string', const: 'generate' },
                        indexes: {
                            oneOf: [
                                { type: 'string', const: 'all' },
                                {
                                    type: 'array',
                                    minItems: 1,
                                    maxItems: 200,
                                    uniqueItems: true,
                                    items: { type: 'string', pattern: '^[a-z][a-z0-9_]*__[a-z][a-z0-9-]*$' },
                                },
                            ],
                        },
                    },
                    required: ['mode', 'indexes'],
                    additionalProperties: false,
                },
                {
                    type: 'object',
                    properties: {
                        mode: { type: 'string', const: 'page' },
                        index: { type: 'string', pattern: '^[a-z][a-z0-9_]*__[a-z][a-z0-9-]*$' },
                        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
                        cursor: { type: 'string', minLength: 1, maxLength: 4096 },
                        fields: {
                            type: 'array',
                            minItems: 1,
                            maxItems: 24,
                            uniqueItems: true,
                            items: { type: 'string' },
                        },
                    },
                    required: ['mode', 'index'],
                    additionalProperties: false,
                },
            ],
        },
    },
    {
        name: 'get_entity',
        description:
            'Read the current, full allowlisted catalog entity by PostgreSQL UUID. Excludes private user attribution and account fields.',
        inputSchema: {
            type: 'object',
            properties: {
                table: { type: 'string', enum: [...INDEX_TABLES] },
                entityId: { type: 'string', format: 'uuid' },
            },
            required: ['table', 'entityId'],
            additionalProperties: false,
        },
    },
    {
        name: 'list_relationship_changes',
        description: 'List queued relationship JSON configs (one mutation per file).',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
    {
        name: 'preview_relationship_changes',
        description: 'Read-only verification of UUID endpoints and junction links; returns planId.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    },
    {
        name: 'apply_relationship_changes',
        description: 'Apply approved add/delete/remove junction changes atomically by planId.',
        inputSchema: {
            type: 'object',
            properties: { planId: { type: 'string', pattern: '^[a-f0-9]{64}$' } },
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
            else if (name === 'query_entities') result = await queryEntities(args);
            else if (name === 'get_entity') result = await getEntity(args);
            else if (name === 'list_relationship_changes') result = await listRelationshipChanges(args);
            else if (name === 'preview_relationship_changes') result = await previewRelationshipChanges(args);
            else if (name === 'apply_relationship_changes') result = await applyRelationshipChanges(args);
            else throw new Error('Unknown tool name: ' + String(name));
            const isPagedQuery =
                name === 'query_entities' &&
                typeof args === 'object' &&
                args !== null &&
                'mode' in args &&
                args.mode === 'page';
            process.stdout.write(
                formatToolResponse(id, result, isPagedQuery ? MAX_MCP_PAGE_RESPONSE_BYTES : undefined),
            );
        } catch (error) {
            const text = error instanceof Error ? error.message : String(error);
            reply(id, { isError: true, content: [{ type: 'text', text }] });
        }
    } else {
        rpcError(id, -32601, 'Method not found');
    }
}

// stdio only. stdout contains JSON-RPC responses, never diagnostics.
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
let processing = Promise.resolve();
input.on('line', (line) => {
    processing = processing
        .then(() => handle(line))
        .catch((error: unknown) => {
            process.stderr.write('DB Curator: ' + String(error) + '\n');
        });
});
