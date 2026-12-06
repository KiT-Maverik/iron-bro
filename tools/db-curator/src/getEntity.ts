import { z } from 'zod';
import type { PoolClient } from 'pg';
import { connect } from './curator.js';
import { INDEX_COLUMNS, INDEX_TABLES } from './indexes.schema.js';

export const GetEntity_Input_Schema = z
    .object({
        table: z.enum(INDEX_TABLES),
        entityId: z.uuid(),
    })
    .strict();

type QueryClient = Pick<PoolClient, 'query'>;
type EntityInput = z.output<typeof GetEntity_Input_Schema>;
const MAX_ENTITY_BYTES = 2 * 1024 * 1024;

/** Fetch one current catalog entity by PostgreSQL UUID with an explicit column allowlist. */
export async function readEntityById(client: QueryClient, input: EntityInput) {
    const { table, entityId } = GetEntity_Input_Schema.parse(input);
    const columns = INDEX_COLUMNS[table] as Record<string, string>;
    const projected = Object.entries(columns)
        .map(([field, sqlColumn]) => '"' + sqlColumn + '" AS "' + field + '"')
        .join(', ');
    // Table/column identifiers come from the static registry; the UUID is parameterized.
    const found = await client.query<Record<string, unknown>>(
        'SELECT ' + projected + ' FROM "' + table + '" WHERE id = $1 LIMIT 1',
        [entityId],
    );
    const entity = found.rows[0];
    if (!entity) throw new Error('ENTITY_NOT_FOUND: ' + table + '/' + entityId);
    if (Buffer.byteLength(JSON.stringify(entity), 'utf8') > MAX_ENTITY_BYTES)
        throw new Error('ENTITY_TOO_LARGE: a single entity exceeds the MCP response limit');
    return { table, entity };
}

export async function getEntity(raw: unknown) {
    const input = GetEntity_Input_Schema.parse(raw);
    const { pool, client } = await connect();
    try {
        return await readEntityById(client, input);
    } finally {
        client.release();
        await pool.end();
    }
}
