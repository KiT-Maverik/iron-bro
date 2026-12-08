import { mkdir, readFile, unlink, writeFile, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool, type PoolClient } from 'pg';
import {
    applySchema,
    COLUMNS,
    PHASES,
    selectionSchema,
    TABLES,
    tablesFromSelection,
    type TableName,
} from './schema.js';
import { AUDIT_ROOT, assertFilesUnchanged, digest, readPending, type PendingChange } from './queue.js';
import { INDEX_COLUMNS, type IndexTable } from './indexes.schema.js';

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
        order: {
            file: string;
            table: TableName;
            operation: string;
            diff?: Record<string, { before: unknown; after: unknown }>;
        }[];
    };
};

const RELATIONSHIP_TABLES = new Set(['signal_set_members', 'signal_sources']);
const SLUG_TABLES = new Set<TableName>(['signals', 'signal_sets']);
const ID_TABLES: Readonly<Record<string, TableName>> = {
    setSlug: 'signal_sets',
    signalSlug: 'signals',
    sourceRef: 'sources',
    signalSetSlug: 'signal_sets',
};

function sourceIdentity(type: unknown, url: unknown): string {
    if (typeof type !== 'string' || typeof url !== 'string') throw new Error('Invalid source identity');
    return type + '|' + url;
}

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

/**
 * Production/remote DB connections are intentionally possible, but require the
 * operator's explicit opt-in. URL parameters must never override the driver host,
 * database or user; only TLS verification may be requested in the URL.
 */
export function validateLocalConnectionUrl(
    value: string | undefined,
    nodeEnv = process.env.NODE_ENV,
    allowNonlocal = process.env.DB_CURATOR_ALLOW_NONLOCAL_DATABASE,
): string {
    if (!value) throw new Error('DB_CURATOR_DATABASE_URL or DB_CURATOR_ACCESS_ADMIN_URL must be provided');
    let url: URL;
    try {
        url = new URL(value);
    } catch {
        throw new Error('Invalid DB Curator PostgreSQL connection URL');
    }
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || !url.pathname.slice(1))
        throw new Error('Expected a PostgreSQL URL with an explicit host and database');
    if (url.hash) throw new Error('Connection URL fragments are not allowed');
    if (
        [...url.searchParams.keys()].some((key) => key !== 'sslmode') ||
        url.searchParams.getAll('sslmode').length > 1 ||
        (url.searchParams.has('sslmode') && !['require', 'verify-full'].includes(url.searchParams.get('sslmode') ?? ''))
    )
        throw new Error('Connection URL parameters may only contain sslmode=require or sslmode=verify-full');

    const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    const databaseName = decodeURIComponent(url.pathname);
    const looksProduction = /prod|staging|release/i.test(databaseName);
    if (allowNonlocal !== '1' && (!localHost || looksProduction || nodeEnv === 'production'))
        throw new Error(
            'Nonlocal/production database blocked (loopback required by default). Explicitly opt in with DB_CURATOR_ALLOW_NONLOCAL_DATABASE=1',
        );
    return value;
}

export async function assertRestrictedRole(client: QueryClient): Promise<void> {
    const state = await client.query<{
        rolsuper: boolean;
        rolcreatedb: boolean;
        rolcreaterole: boolean;
        can_create: boolean;
    }>(`
        SELECT r.rolsuper, r.rolcreatedb, r.rolcreaterole,
            has_schema_privilege(current_user, 'public', 'CREATE') AS can_create
        FROM pg_roles r WHERE r.rolname = current_user
    `);
    const role = state.rows[0];
    if (!role || role.rolsuper || role.rolcreatedb || role.rolcreaterole || role.can_create)
        throw new Error('DB Curator requires a non-admin, non-schema-owner PostgreSQL role');
    const permissions = await client.query<{
        name: string;
        can_delete: boolean;
        can_truncate: boolean;
        can_own: boolean;
    }>(
        `
        SELECT c.relname AS name,
            has_table_privilege(current_user, c.oid, 'DELETE') AS can_delete,
            has_table_privilege(current_user, c.oid, 'TRUNCATE') AS can_truncate,
            pg_has_role(current_user, c.relowner, 'MEMBER') AS can_own
        FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relname = ANY($1::text[])
    `,
        [[...TABLES]],
    );
    if (
        permissions.rows.length !== TABLES.length ||
        permissions.rows.some(
            (row) =>
                row.can_truncate ||
                row.can_own ||
                (RELATIONSHIP_TABLES.has(row.name) ? !row.can_delete : row.can_delete),
        )
    )
        throw new Error(
            'DB Curator requires DELETE only on the two allowlisted junction tables, no ownership or TRUNCATE',
        );
    const sensitive = await client.query<{ can_select_private: boolean }>(`
        SELECT has_column_privilege(
            current_user, 'public.signals', 'reporter_user_id', 'SELECT'
        ) AS can_select_private
    `);
    if (!sensitive.rows[0] || sensitive.rows[0].can_select_private)
        throw new Error('DB Curator role must not SELECT private signal reporter account links');

    const counters = await client.query<{ can_insert: boolean; can_update: boolean }>(`
        SELECT
            has_table_privilege(current_user, 'public.signal_category_counters', 'INSERT') AS can_insert,
            has_table_privilege(current_user, 'public.signal_category_counters', 'UPDATE') AS can_update
    `);
    if (!counters.rows[0] || counters.rows[0].can_insert || counters.rows[0].can_update)
        throw new Error('DB Curator role must not directly modify the signal index allocator');
    const grants = await client.query<{
        can_edit_type: boolean;
        can_edit_url: boolean;
        can_insert_affiliations: boolean;
        can_update_affiliations: boolean;
        can_update_checkpoint: boolean;
        can_assign_set_source: boolean;
    }>(`
        SELECT
            has_column_privilege(current_user, 'public.sources', 'type', 'UPDATE') AS can_edit_type,
            has_column_privilege(current_user, 'public.sources', 'url', 'UPDATE') AS can_edit_url,
            has_column_privilege(current_user, 'public.sources', 'affiliations', 'INSERT') AS can_insert_affiliations,
            has_column_privilege(current_user, 'public.sources', 'affiliations', 'UPDATE') AS can_update_affiliations,
            has_column_privilege(current_user, 'public.sources', 'last_reviewed_commit_sha', 'UPDATE') AS can_update_checkpoint,
            has_column_privilege(current_user, 'public.signal_sets', 'source_id', 'UPDATE') AS can_assign_set_source
    `);
    const allowed = grants.rows[0];
    if (
        !allowed ||
        allowed.can_edit_type ||
        allowed.can_edit_url ||
        !allowed.can_insert_affiliations ||
        !allowed.can_update_affiliations ||
        !allowed.can_update_checkpoint ||
        !allowed.can_assign_set_source
    )
        throw new Error('DB Curator grants are outdated or allow modification of Source identity; rerun grants.sql');
}

/**
 * Explicit projections keep the least-privilege SELECT grant effective; no SELECT *
 * and no reporter_user_id, even when the caller updates catalog content.
 */
function curatorReadColumns(table: IndexTable): string {
    const allowed = Object.values(INDEX_COLUMNS[table]) as string[];
    if (table === 'signals') allowed.push('reporter');
    return [...new Set(allowed)].map((column) => quoted(column)).join(', ');
}

async function getRow(client: QueryClient, table: TableName, key: string): Promise<Row | undefined> {
    if (table !== 'sources' && !SLUG_TABLES.has(table)) throw new Error('Internal error: not an addressable table');
    const columns = curatorReadColumns(table as IndexTable);
    if (table === 'signals' && /^[A-Z]{3}-[1-9][0-9]*$/.test(key)) {
        const [category, number] = key.split('-');
        if (!Number.isSafeInteger(Number(number))) throw new Error('Signal code outside safe range');
        const result = await client.query(
            'SELECT ' + columns + ' FROM "signals" WHERE category = $1 AND "index" = $2',
            [category, Number(number)],
        );
        return result.rows[0] as Row | undefined;
    }
    if (table === 'sources') {
        if (/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(key)) {
            const result = await client.query('SELECT ' + columns + ' FROM "sources" WHERE id = $1', [key]);
            return result.rows[0] as Row | undefined;
        }
        const delimiter = key.indexOf('|');
        if (delimiter < 0) throw new Error('Source reference must specify type and URL');
        const result = await client.query('SELECT ' + columns + ' FROM "sources" WHERE type = $1 AND url = $2', [
            key.slice(0, delimiter),
            key.slice(delimiter + 1),
        ]);
        return result.rows[0] as Row | undefined;
    }
    const result = await client.query('SELECT ' + columns + ' FROM ' + quoted(table) + ' WHERE slug = $1', [key]);
    return result.rows[0] as Row | undefined;
}

function same(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

function refKey(table: TableName, slug: string): string {
    return table + ':' + slug;
}

async function reference(client: QueryClient, staged: Set<string>, key: string, slug: string): Promise<string> {
    const table = ID_TABLES[key];
    if (!table) throw new Error('Unsupported foreign key field: ' + key);
    const ref = refKey(table, slug);
    if (staged.has(ref)) return '@pending:' + ref;
    const row = await getRow(client, table, slug);
    if (typeof row?.id !== 'string')
        throw new Error(
            'Missing reference ' + table + '/' + slug + ' (include its pending insert table in the selected batch)',
        );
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
        if (file.operation !== 'insert' || (file.table !== 'sources' && !SLUG_TABLES.has(file.table))) continue;
        const identity = file.table === 'sources' ? sourceIdentity(file.data.type, file.data.url) : file.data.slug;
        if (typeof identity !== 'string') throw new Error('Missing insert identity');
        const key = refKey(file.table, identity);
        if (staged.has(key)) throw new Error('Duplicate pending insertion: ' + key);
        staged.add(key);
    }
    const pairs = new Set<string>();
    const updatedTargets = new Set<string>();
    const changes: PlanItem[] = [];
    for (const file of files) {
        const item: PlanItem = { file };
        if (file.operation === 'insert' && (SLUG_TABLES.has(file.table) || file.table === 'sources')) {
            const identity = file.table === 'sources' ? sourceIdentity(file.data.type, file.data.url) : file.data.slug;
            if (await getRow(client, file.table, String(identity)))
                throw new Error(file.relativePath + ': identity already exists; do not overwrite');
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
            const target = refKey(file.table, current.id);
            if (updatedTargets.has(target))
                throw new Error(file.relativePath + ': duplicate update target in pending batch');
            updatedTargets.add(target);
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
        if (file.table === 'signal_set_members' || file.table === 'signal_sources') {
            if (file.operation !== 'insert') throw new Error('Associations cannot be updated');
            const columns =
                file.table === 'signal_set_members'
                    ? (['setSlug', 'signalSlug'] as const)
                    : (['signalSlug', 'sourceRef'] as const);
            const ids = columns.map((field) => refs[field]);
            const key = file.table + ':' + ids.join(':');
            if (pairs.has(key)) throw new Error(file.relativePath + ': duplicate association in pending batch');
            pairs.add(key);
            if (ids.every((id) => !id.startsWith('@pending:'))) {
                const [left, right] = ids;
                const fields = columns.map((field) => COLUMNS[file.table][field]);
                const found = await client.query(
                    'SELECT 1 FROM ' +
                        quoted(file.table) +
                        ' WHERE ' +
                        quoted(fields[0]) +
                        ' = $1 AND ' +
                        quoted(fields[1]) +
                        ' = $2',
                    [left, right],
                );
                if (found.rows.length) throw new Error(file.relativePath + ': association already exists');
            }
        }
        changes.push(item);
    }
    const fingerprint = digest(
        JSON.stringify({
            tables: [...tables].sort(),
            entries: changes.map(({ file, existingId, diff, references }) => ({
                path: file.relativePath,
                digest: file.digest,
                existingId,
                diff,
                references,
            })),
        }),
    );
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
                file: file.relativePath,
                table: file.table,
                operation: file.operation,
                ...(diff ? { diff } : {}),
            })),
        },
    };
}

async function getReferenceId(
    client: QueryClient,
    ids: Map<string, string>,
    field: string,
    slug: string,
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
    client: QueryClient,
    item: PlanItem,
    ids: Map<string, string>,
): Promise<{ file: string; id?: string }> {
    const { file, existingId } = item;
    const columns = COLUMNS[file.table];
    const entries: [string, unknown][] = [];
    for (const [field, value] of Object.entries(file.data)) {
        // Source references on sets are resolved after the source insert phase.
        if (file.table === 'signal_sets' && field === 'sourceRef') continue;
        const name = columns[field];
        if (!name) throw new Error('Unapproved column: ' + field);
        const resolved =
            field in ID_TABLES
                ? await getReferenceId(client, ids, field, String(value))
                : field === 'reporter' && value !== null
                  ? JSON.stringify(value)
                  : value;
        entries.push([name, resolved]);
    }
    if (file.operation === 'insert') {
        const names = entries.map(([name]) => quoted(name)).join(', ');
        const placeholders = entries.map((_, index) => '$' + (index + 1)).join(', ');
        const result = await client.query(
            'INSERT INTO ' +
                quoted(file.table) +
                ' (' +
                names +
                ') VALUES (' +
                placeholders +
                ') RETURNING ' +
                (SLUG_TABLES.has(file.table)
                    ? 'id, slug'
                    : file.table === 'sources'
                      ? 'id, type, url'
                      : '1 AS affected'),
            entries.map(([, value]) => value),
        );
        const row = result.rows[0] as Row | undefined;
        if (!row) throw new Error('INSERT returned no row: ' + file.relativePath);
        if (typeof row.id === 'string' && typeof row.slug === 'string') ids.set(refKey(file.table, row.slug), row.id);
        if (file.table === 'sources' && typeof row.id === 'string' && typeof row.url === 'string')
            ids.set(refKey('sources', sourceIdentity(row.type, row.url)), row.id);
        return { file: file.relativePath, ...(typeof row.id === 'string' ? { id: row.id } : {}) };
    }
    if (!existingId) throw new Error('Missing update target');
    if (!entries.length && file.table === 'signal_sets') return { file: file.relativePath, id: existingId };
    const setClauses = entries.map(([name], index) => quoted(name) + ' = $' + (index + 1)).join(', ');
    const result = await client.query(
        'UPDATE ' +
            quoted(file.table) +
            ' SET ' +
            setClauses +
            (file.table === 'signals' ? ', updated_at = NOW()' : '') +
            ' WHERE id = $' +
            (entries.length + 1) +
            ' RETURNING id',
        [...entries.map(([, value]) => value), existingId],
    );
    if (result.rowCount !== 1) throw new Error('Update target disappeared: ' + file.relativePath);
    return { file: file.relativePath, id: existingId };
}

export async function connect(): Promise<{ pool: Pool; client: PoolClient }> {
    const connectionString = validateLocalConnectionUrl(process.env.DB_CURATOR_DATABASE_URL);
    const pool = new Pool({
        connectionString,
        max: 1,
        connectionTimeoutMillis: 5000,
        statement_timeout: 10000,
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
        file: change.relativePath,
        table: change.table,
        operation: change.operation,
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
            // Match report/rebuild scoring lock ordering before catalog entity rows.
            await client.query('SELECT pg_advisory_xact_lock(47653, 1)');
            await client.query('SELECT pg_advisory_xact_lock(19061, 22001)');
            const plan = await buildPlan(client, files, selected, true);
            if (plan.planId !== planId) throw new Error('STALE_PLAN: preview again before applying');
            const ids = new Map<string, string>();
            for (const phase of PHASES) {
                for (const table of phase) {
                    for (const item of plan.changes.filter((entry) => entry.file.table === table)) {
                        completed.push(await executeChange(client, item, ids));
                    }
                }
                // Sets are created first so Sources can reference their UUIDs in affiliations.
                // Set.source_id is deferred until AFTER sources are created in this transaction.
                if (phase.includes('sources')) {
                    for (const item of plan.changes.filter(
                        (entry) => entry.file.table === 'signal_sets' && typeof entry.file.data.sourceRef === 'string',
                    )) {
                        const { file } = item;
                        const setId = item.existingId ?? ids.get(refKey('signal_sets', String(file.data.slug)));
                        if (!setId) throw new Error('Could not resolve Signal Set for deferred source');
                        const sourceId = await getReferenceId(client, ids, 'sourceRef', String(file.data.sourceRef));
                        const updated = await client.query('UPDATE "signal_sets" SET source_id = $1 WHERE id = $2', [
                            sourceId,
                            setId,
                        ]);
                        if (updated.rowCount !== 1) throw new Error('Deferred source assignment failed');
                    }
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
        await writeFile(
            join(AUDIT_ROOT, planId + '.json'),
            JSON.stringify(
                {
                    planId,
                    committedAt: new Date().toISOString(),
                    completed,
                    files: files.map((file) => ({ file: file.relativePath, sha256: file.digest })),
                },
                null,
                2,
            ) + '\n',
            { flag: 'wx' },
        );
        for (const file of files) {
            try {
                const stat = await lstat(file.path);
                if (
                    !stat.isFile() ||
                    stat.isSymbolicLink() ||
                    digest(await readFile(file.path, 'utf8')) !== file.digest
                )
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
