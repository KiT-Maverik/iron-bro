import { mkdir, readFile, unlink, writeFile, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool, type PoolClient } from 'pg';
import {
    applySchema, COLUMNS, PHASES, selectionSchema, TABLES,
    tablesFromSelection, type TableName,
} from './schema.js';
import {
    AUDIT_ROOT, assertFilesUnchanged, digest, readPending,
    type PendingChange,
} from './queue.js';

type Row = Record<string, unknown>;
type QueryClient = Pick<PoolClient, 'query'>;
type PlanItem = {
    file: PendingChange;
    existingId?: string;
    diff?: Record<string, { before: unknown; after: unknown }>;
    references?: Record<string, string>;
};
export type Plan = {
    planId: string;
    changes: PlanItem[];
    preview: {
        planId: string;
        counts: { insert: number; update: number };
        order: { file: string; table: TableName; operation: string;
            diff?: Record<string, { before: unknown; after: unknown }> }[];
    };
};

const SLUG_TABLES = new Set<TableName>(['signals', 'signal_sets', 'publications', 'books']);
const ID_TABLES: Readonly<Record<string, TableName>> = {
    setSlug: 'signal_sets',
    signalSlug: 'signals',
    publicationSlug: 'publications',
    signalSetSlug: 'signal_sets',
};

function quoted(column: string): string {
    // Never accept dynamic identifiers that have not appeared in our hardcoded registry.
    if (!/^[a-z_]+$/.test(column)) throw new Error('Invalid internal SQL column');
    return '"' + column + '"';
}

function displayError(error: unknown): string {
    if (error instanceof Error) {
        const pgError = error as Error & { code?: string; constraint?: string };
        if (pgError.code === '23505')
            return 'Unique constraint violation (' + (pgError.constraint ?? 'unknown') + '): ' + pgError.message;
        return error.message;
    }
    return String(error);
}

export function validateLocalConnectionUrl(value: string | undefined, nodeEnv = process.env.NODE_ENV): string {
    if (nodeEnv === 'production') throw new Error('DB Curator is forbidden in NODE_ENV=production');
    if (!value) throw new Error('DB_CURATOR_DATABASE_URL must be provided (never use DATABASE_URL)');
    const url = new URL(value);
    if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
        throw new Error('DB Curator only permits loopback PostgreSQL connections');
    if (/prod|staging|release/i.test(decodeURIComponent(url.pathname)))
        throw new Error('Refusing a production/staging database name');
    return value;
}

export async function assertRestrictedRole(client: QueryClient): Promise<void> {
    const state = await client.query<{
        rolsuper: boolean; rolcreatedb: boolean; rolcreaterole: boolean;
        can_create: boolean;
    }>(\`
        SELECT r.rolsuper, r.rolcreatedb, r.rolcreaterole,
            has_schema_privilege(current_user, 'public', 'CREATE') AS can_create
        FROM pg_roles r WHERE r.rolname = current_user
    \`);
    const role = state.rows[0];
    if (!role || role.rolsuper || role.rolcreatedb || role.rolcreaterole || role.can_create)
        throw new Error('DB Curator requires a non-admin, non-schema-owner PostgreSQL role');
    const permissions = await client.query<{
        name: string; can_delete: boolean; can_truncate: boolean; can_own: boolean;
    }>(\`
        SELECT c.relname AS name,
            has_table_privilege(current_user, c.oid, 'DELETE') AS can_delete,
            has_table_privilege(current_user, c.oid, 'TRUNCATE') AS can_truncate,
            pg_has_role(current_user, c.relowner, 'MEMBER') AS can_own
        FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relname = ANY($1::text[])
    \`, [[...TABLES]]);
    if (permissions.rows.length !== TABLES.length ||
        permissions.rows.some((row) => row.can_delete || row.can_truncate || row.can_own))
        throw new Error('DB Curator role must not own, DELETE or TRUNCATE catalog tables');
}

async function getRow(client: QueryClient, table: TableName, key: string): Promise<Row | undefined> {
    if (!SLUG_TABLES.has(table)) throw new Error('Internal error: not an addressable table');
    if (table === 'signals' && /^[A-Z]{3}-[1-9][0-9]*$/.test(key)) {
        const [category, number] = key.split('-');
        if (!Number.isSafeInteger(Number(number))) throw new Error('Signal code outside safe range');
        const result = await client.query('SELECT * FROM "signals" WHERE category = $1 AND "index" = $2',
            [category, Number(number)]);
        return result.rows[0] as Row | undefined;
    }
    const result = await client.query('SELECT * FROM ' + quoted(table) + ' WHERE slug = $1', [key]);
    return result.rows[0] as Row | undefined;
}

function same(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

function refKey(table: TableName, slug: string): string {
    return table + ':' + slug;
}

async function reference(
    client: QueryClient, staged: Set<string>, key: string, slug: string,
): Promise<string> {
    const table = ID_TABLES[key];
    if (!table) throw new Error('Unsupported foreign key field: ' + key);
    const ref = refKey(table, slug);
    if (staged.has(ref)) return '@pending:' + ref;
    const row = await getRow(client, table, slug);
    if (typeof row?.id !== 'string')
        throw new Error('Missing reference ' + table + '/' + slug +
            ' (include its pending insert table in the selected batch)');
    return row.id;
}

/** Read-only preview. A staged reference is validated, but not assigned a fake UUID. */
export async function buildPlan(
    client: QueryClient,
    files: readonly PendingChange[],
    tables: readonly TableName[],
    lockUpdates = false,
): Promise<Plan> {
    const staged = new Set<string>();
    for (const file of files) {
        if (file.operation === 'insert' && typeof file.data.slug === 'string') {
            const key = refKey(file.table, file.data.slug);
            if (staged.has(key)) throw new Error('Duplicate pending insertion: ' + key);
            staged.add(key);
        }
    }
    const pairs = new Set<string>();
    const changes: PlanItem[] = [];
    for (const file of files) {
        const item: PlanItem = { file };
        if (file.operation === 'insert' && SLUG_TABLES.has(file.table)) {
            if (await getRow(client, file.table, String(file.data.slug)))
                throw new Error(file.relativePath + ': slug already exists; do not overwrite');
        }
        if (file.operation === 'update') {
            const current = await getRow(client, file.table, file.key);
            if (!current || typeof current.id !== 'string')
                throw new Error(file.relativePath + ': target record does not exist');
            // The apply path locks update targets and rechecks the full plan after locking.
            if (lockUpdates) {
                await client.query('SELECT id FROM ' + quoted(file.table) + ' WHERE id = $1 FOR UPDATE', [current.id]);
                const fresh = await getRow(client, file.table, file.key);
                if (!fresh || fresh.id !== current.id || !same(fresh, current))
                    throw new Error(file.relativePath + ': target changed during preview');
            }
            item.existingId = current.id;
            item.diff = {};
            for (const [field, value] of Object.entries(file.data)) {
                const column = COLUMNS[file.table][field];
                if (!column) throw new Error('Field is not allowlisted: ' + field);
                item.diff[field] = { before: current[column], after: value };
            }
        }
        const refs: Record<string, string> = {};
        for (const [field, value] of Object.entries(file.data)) {
            if (field in ID_TABLES) refs[field] = await reference(client, staged, field, String(value));
        }
        if (Object.keys(refs).length) item.references = refs;
        if (file.table === 'signal_set_members' || file.table === 'signal_publications') {
            if (file.operation !== 'insert') throw new Error('Associations cannot be updated');
            const columns = file.table === 'signal_set_members'
                ? ['setSlug', 'signalSlug'] as const
                : ['signalSlug', 'publicationSlug'] as const;
            const ids = columns.map((field) => refs[field]);
            const key = file.table + ':' + ids.join(':');
            if (pairs.has(key)) throw new Error(file.relativePath + ': duplicate association in pending batch');
            pairs.add(key);
            if (ids.every((id) => !id.startsWith('@pending:'))) {
                const [left, right] = ids;
                const fields = columns.map((field) => COLUMNS[file.table][field]);
                const found = await client.query(
                    'SELECT 1 FROM ' + quoted(file.table) + ' WHERE ' +
                    quoted(fields[0]) + ' = $1 AND ' + quoted(fields[1]) + ' = $2',
                    [left, right],
                );
                if (found.rows.length) throw new Error(file.relativePath + ': association already exists');
            }
        }
        changes.push(item);
    }
    const fingerprint = digest(JSON.stringify({
        tables: [...tables].sort(),
        entries: changes.map(({ file, existingId, diff, references }) => ({
            path: file.relativePath, digest: file.digest, existingId, diff, references,
        })),
    }));
    return {
        planId: fingerprint,
        changes,
        preview: {
            planId: fingerprint,
            counts: {
                insert: changes.filter((change) => change.file.operation === 'insert').length,
                update: changes.filter((change) => change.file.operation === 'update').length,
            },
            order: changes.map(({ file, diff }) => ({
                file: file.relativePath, table: file.table, operation: file.operation,
                ...(diff ? { diff } : {}),
            })),
        },
    };
}

async function getReferenceId(
    client: QueryClient, ids: Map<string, string>,
    field: string, slug: string,
): Promise<string> {
    const table = ID_TABLES[field];
    const key = refKey(table, slug);
    const cached = ids.get(key);
    if (cached) return cached;
    const row = await getRow(client, table, slug);
    if (!row || typeof row.id !== 'string') throw new Error('Cannot resolve ' + key);
    ids.set(key, row.id);
    return row.id;
}

async function executeChange(
    client: QueryClient, item: PlanItem, ids: Map<string, string>,
): Promise<{ file: string; id?: string }> {
    const { file, existingId } = item;
    const columns = COLUMNS[file.table];
    const entries: [string, unknown][] = [];
    for (const [field, value] of Object.entries(file.data)) {
        const name = columns[field];
        if (!name) throw new Error('Unapproved column: ' + field);
        const resolved = field in ID_TABLES
            ? await getReferenceId(client, ids, field, String(value))
            : field === 'reporter' && value !== null ? JSON.stringify(value) : value;
        entries.push([name, resolved]);
    }
    if (file.operation === 'insert') {
        const names = entries.map(([name]) => quoted(name)).join(', ');
        const placeholders = entries.map((_, index) => '$' + (index + 1)).join(', ');
        const result = await client.query(
            'INSERT INTO ' + quoted(file.table) + ' (' + names + ') VALUES (' + placeholders + ') RETURNING *',
            entries.map(([, value]) => value),
        );
        const row = result.rows[0] as Row | undefined;
        if (!row) throw new Error('INSERT returned no row: ' + file.relativePath);
        if (typeof row.id === 'string' && typeof row.slug === 'string')
            ids.set(refKey(file.table, row.slug), row.id);
        return { file: file.relativePath, ...(typeof row.id === 'string' ? { id: row.id } : {}) };
    }
    if (!existingId) throw new Error('Missing update target');
    const setClauses = entries.map(([name], index) => quoted(name) + ' = $' + (index + 1)).join(', ');
    const result = await client.query(
        'UPDATE ' + quoted(file.table) + ' SET ' + setClauses +
            (file.table === 'signals' || file.table === 'books' ? ', updated_at = NOW()' : '') +
            ' WHERE id = $' + (entries.length + 1) + ' RETURNING id',
        [...entries.map(([, value]) => value), existingId],
    );
    if (result.rowCount !== 1) throw new Error('Update target disappeared: ' + file.relativePath);
    return { file: file.relativePath, id: existingId };
}

async function connect(): Promise<{ pool: Pool; client: PoolClient }> {
    const connectionString = validateLocalConnectionUrl(process.env.DB_CURATOR_DATABASE_URL);
    const pool = new Pool({
        connectionString, max: 1,
        connectionTimeoutMillis: 5000, statement_timeout: 10000,
        application_name: 'iron_bro_local_db_curator',
    });
    try {
        const client = await pool.connect();
        try {
            await assertRestrictedRole(client);
            return { pool, client };
        } catch (error) {
            client.release();
            throw error;
        }
    } catch (error) {
        await pool.end();
        throw error;
    }
}

export async function listPending(selection: unknown) {
    const { tables } = selectionSchema.parse(selection);
    return (await readPending(tablesFromSelection(tables))).map((change) => ({
        file: change.relativePath, table: change.table, operation: change.operation,
        digest: change.digest,
    }));
}

export async function previewChanges(selection: unknown) {
    const { tables } = selectionSchema.parse(selection);
    const selected = tablesFromSelection(tables);
    const files = await readPending(selected);
    const { pool, client } = await connect();
    try {
        const plan = await buildPlan(client, files, selected);
        return plan.preview;
    } finally {
        client.release();
        await pool.end();
    }
}

export async function applyChanges(input: unknown) {
    const { tables, planId } = applySchema.parse(input);
    const selected = tablesFromSelection(tables);
    const files = await readPending(selected);
    if (!files.length) throw new Error('No selected pending changes to apply');
    const { pool, client } = await connect();
    const completed: { file: string; id?: string }[] = [];
    let committed = false;
    try {
        await client.query('BEGIN');
        try {
            await client.query('SELECT pg_advisory_xact_lock(19061, 22001)');
            const plan = await buildPlan(client, files, selected, true);
            if (plan.planId !== planId) throw new Error('STALE_PLAN: preview again before applying');
            const ids = new Map<string, string>();
            for (const phase of PHASES) for (const table of phase) {
                for (const item of plan.changes.filter((entry) => entry.file.table === table)) {
                    completed.push(await executeChange(client, item, ids));
                }
            }
            await assertFilesUnchanged(files);
            await client.query('COMMIT');
            committed = true;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
    } finally {
        client.release();
        await pool.end();
    }
    // PostgreSQL commit precedes local file cleanup. Never report a successful commit as failed.
    const cleanupErrors: string[] = [];
    try {
        await mkdir(AUDIT_ROOT, { recursive: true });
        await writeFile(join(AUDIT_ROOT, planId + '.json'), JSON.stringify({
            planId, committedAt: new Date().toISOString(), completed,
            files: files.map((file) => ({ file: file.relativePath, sha256: file.digest })),
        }, null, 2) + '\n', { flag: 'wx' });
        for (const file of files) {
            try {
                const stat = await lstat(file.path);
                if (!stat.isFile() || stat.isSymbolicLink() ||
                    digest(await readFile(file.path, 'utf8')) !== file.digest)
                    throw new Error('Pending file changed after commit');
                await unlink(file.path);
            } catch (error) {
                cleanupErrors.push(file.relativePath + ': ' + displayError(error));
            }
        }
    } catch (error) {
        cleanupErrors.push('Audit/cleanup failed: ' + displayError(error));
    }
    return { applied: committed, planId, completed, cleanupErrors };
}
 + (entries.length + 1) + ' RETURNING id',
        [...entries.map(([, value]) => value), existingId],
    );
    if (result.rowCount !== 1) throw new Error('Update target disappeared: ' + file.relativePath);
    return { file: file.relativePath, id: existingId };
}

async function connect(): Promise<{ pool: Pool; client: PoolClient }> {
    const connectionString = validateLocalConnectionUrl(process.env.DB_CURATOR_DATABASE_URL);
    const pool = new Pool({
        connectionString, max: 1,
        connectionTimeoutMillis: 5000, statement_timeout: 10000,
        application_name: 'iron_bro_local_db_curator',
    });
    try {
        const client = await pool.connect();
        try {
            await assertRestrictedRole(client);
            return { pool, client };
        } catch (error) {
            client.release();
            throw error;
        }
    } catch (error) {
        await pool.end();
        throw error;
    }
}

export async function listPending(selection: unknown) {
    const { tables } = selectionSchema.parse(selection);
    return (await readPending(tablesFromSelection(tables))).map((change) => ({
        file: change.relativePath, table: change.table, operation: change.operation,
        digest: change.digest,
    }));
}

export async function previewChanges(selection: unknown) {
    const { tables } = selectionSchema.parse(selection);
    const selected = tablesFromSelection(tables);
    const files = await readPending(selected);
    const { pool, client } = await connect();
    try {
        const plan = await buildPlan(client, files, selected);
        return plan.preview;
    } finally {
        client.release();
        await pool.end();
    }
}

export async function applyChanges(input: unknown) {
    const { tables, planId } = applySchema.parse(input);
    const selected = tablesFromSelection(tables);
    const files = await readPending(selected);
    if (!files.length) throw new Error('No selected pending changes to apply');
    const { pool, client } = await connect();
    const completed: { file: string; id?: string }[] = [];
    let committed = false;
    try {
        await client.query('BEGIN');
        try {
            await client.query('SELECT pg_advisory_xact_lock(19061, 22001)');
            const plan = await buildPlan(client, files, selected, true);
            if (plan.planId !== planId) throw new Error('STALE_PLAN: preview again before applying');
            const ids = new Map<string, string>();
            for (const phase of PHASES) for (const table of phase) {
                for (const item of plan.changes.filter((entry) => entry.file.table === table)) {
                    completed.push(await executeChange(client, item, ids));
                }
            }
            await assertFilesUnchanged(files);
            await client.query('COMMIT');
            committed = true;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
    } finally {
        client.release();
        await pool.end();
    }
    // PostgreSQL commit precedes local file cleanup. Never report a successful commit as failed.
    const cleanupErrors: string[] = [];
    try {
        await mkdir(AUDIT_ROOT, { recursive: true });
        await writeFile(join(AUDIT_ROOT, planId + '.json'), JSON.stringify({
            planId, committedAt: new Date().toISOString(), completed,
            files: files.map((file) => ({ file: file.relativePath, sha256: file.digest })),
        }, null, 2) + '\\n', { flag: 'wx' });
        for (const file of files) {
            try {
                const stat = await lstat(file.path);
                if (!stat.isFile() || stat.isSymbolicLink() ||
                    digest(await readFile(file.path, 'utf8')) !== file.digest)
                    throw new Error('Pending file changed after commit');
                await unlink(file.path);
            } catch (error) {
                cleanupErrors.push(file.relativePath + ': ' + displayError(error));
            }
        }
    } catch (error) {
        cleanupErrors.push('Audit/cleanup failed: ' + displayError(error));
    }
    return { applied: committed, planId, completed, cleanupErrors };
}
