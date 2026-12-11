import { Pool, type PoolClient } from 'pg';
import { z } from 'zod';
import { validateLocalConnectionUrl } from './curator.js';

export const SetContributionAccess_Input_Schema = z
    .object({
        userId: z.uuid(),
        mode: z.enum(['the-high-ground', 'ainakin-slopwalker']),
    })
    .strict();

type QueryClient = Pick<PoolClient, 'query'>;
type AccessInput = z.output<typeof SetContributionAccess_Input_Schema>;
type AccessMode = AccessInput['mode'];

function accessMode(expiresAt: Date | null, now: Date): AccessMode {
    return expiresAt && expiresAt.getTime() > now.getTime() ? 'ainakin-slopwalker' : 'the-high-ground';
}

function asDate(value: unknown): Date | null {
    if (value === null || value === undefined) return null;
    const date = value instanceof Date ? value : new Date(String(value));
    if (!Number.isFinite(date.getTime())) throw new Error('Invalid restriction expiry in database');
    return date;
}

/**
 * Strictly isolate access management from the catalog curator role. The admin
 * connection may write ONLY the user MVCC lock marker and restriction row.
 */
export async function assertAccessAdminRole(client: QueryClient): Promise<void> {
    const roles = await client.query<{
        name: string;
        rolsuper: boolean;
        rolcreatedb: boolean;
        rolcreaterole: boolean;
        can_create: boolean;
        user_owner: boolean;
        restriction_owner: boolean;
    }>(`
        SELECT current_user AS name, r.rolsuper, r.rolcreatedb, r.rolcreaterole,
            has_schema_privilege(current_user, 'public', 'CREATE') AS can_create,
            pg_has_role(current_user, u.relowner, 'MEMBER') AS user_owner,
            pg_has_role(current_user, cr.relowner, 'MEMBER') AS restriction_owner
        FROM pg_roles r
        CROSS JOIN pg_class u
        CROSS JOIN pg_class cr
        WHERE r.rolname = current_user
            AND u.oid = 'public.users'::regclass
            AND cr.oid = 'public.contribution_restrictions'::regclass
    `);
    const role = roles.rows[0];
    if (
        !role ||
        role.name !== 'iron_bro_access_admin' ||
        role.rolsuper ||
        role.rolcreatedb ||
        role.rolcreaterole ||
        role.can_create ||
        role.user_owner ||
        role.restriction_owner
    )
        throw new Error('Access administrator requires its dedicated non-owner, non-admin database role');

    const rights = await client.query<{
        can_read_user: boolean;
        can_lock_user: boolean;
        can_read_expiry: boolean;
        can_insert_restriction: boolean;
        can_update_restriction: boolean;
        can_delete_restriction: boolean;
        can_insert_user: boolean;
        can_delete_user: boolean;
        can_change_identity: boolean;
    }>(`
        SELECT
            has_column_privilege(current_user, 'public.users', 'id', 'SELECT') AS can_read_user,
            has_column_privilege(current_user, 'public.users', 'created_at', 'UPDATE') AS can_lock_user,
            has_column_privilege(current_user, 'public.contribution_restrictions', 'expires_at', 'SELECT')
                AS can_read_expiry,
            has_column_privilege(current_user, 'public.contribution_restrictions', 'user_id', 'INSERT')
                AND has_column_privilege(current_user, 'public.contribution_restrictions', 'expires_at', 'INSERT')
                AS can_insert_restriction,
            has_column_privilege(current_user, 'public.contribution_restrictions', 'expires_at', 'UPDATE')
                AS can_update_restriction,
            has_table_privilege(current_user, 'public.contribution_restrictions', 'DELETE')
                AS can_delete_restriction,
            has_table_privilege(current_user, 'public.users', 'INSERT') AS can_insert_user,
            has_table_privilege(current_user, 'public.users', 'DELETE') AS can_delete_user,
            has_column_privilege(current_user, 'public.users', 'auth_issuer', 'UPDATE')
                OR has_column_privilege(current_user, 'public.users', 'auth_subject', 'UPDATE')
                OR has_column_privilege(current_user, 'public.users', 'id', 'UPDATE')
                AS can_change_identity
    `);
    const allowed = rights.rows[0];
    if (
        !allowed ||
        !allowed.can_read_user ||
        !allowed.can_lock_user ||
        !allowed.can_read_expiry ||
        !allowed.can_insert_restriction ||
        !allowed.can_update_restriction ||
        !allowed.can_delete_restriction ||
        allowed.can_insert_user ||
        allowed.can_delete_user ||
        allowed.can_change_identity
    )
        throw new Error('Access administrator lacks narrowly scoped permissions');

    const catalog = await client.query<{ unsafe: boolean }>(
        `
        SELECT COALESCE(bool_or(
            has_any_column_privilege(current_user, c.oid, 'INSERT')
            OR has_any_column_privilege(current_user, c.oid, 'UPDATE')
            OR has_table_privilege(current_user, c.oid, 'DELETE')
            OR has_table_privilege(current_user, c.oid, 'TRUNCATE')
        ), false) AS unsafe
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
          AND c.relname = ANY($1::text[])
    `,
        [['signals', 'signal_sets', 'publications', 'books', 'signal_set_members', 'signal_publications']],
    );
    if (!catalog.rows[0] || catalog.rows[0].unsafe)
        throw new Error('Access administrator cannot possess catalog mutation privileges');
}

/**
 * The same users-row MVCC update lock used by contribution.service.ts.
 * Never write the access restriction without locking the owner first.
 * A natural expiry restores High Ground; this is not a permanent access tier.
 */
export async function applyContributionAccess(client: QueryClient, raw: unknown) {
    const input = SetContributionAccess_Input_Schema.parse(raw);
    let committed = false;
    await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
    try {
        const lock = await client.query<{ id: string }>(
            'UPDATE "users" SET created_at = created_at WHERE id = $1 RETURNING id',
            [input.userId],
        );
        if (lock.rows.length !== 1)
            throw new Error('USER_NOT_FOUND: the specified internal UUID is not a provisioned user');

        const previous = await client.query<{ expires_at: Date | null }>(
            'SELECT expires_at FROM "contribution_restrictions" WHERE user_id = $1',
            [input.userId],
        );
        const oldExpiry = asDate(previous.rows[0]?.expires_at);
        const oldMode = accessMode(oldExpiry, new Date());
        let expiry: Date | null = null;
        if (input.mode === 'the-high-ground') {
            await client.query('DELETE FROM "contribution_restrictions" WHERE user_id = $1', [input.userId]);
        } else {
            const changed = await client.query<{ expires_at: Date }>(
                `
                INSERT INTO "contribution_restrictions" (user_id, expires_at)
                VALUES ($1, clock_timestamp() + INTERVAL '24 hours')
                ON CONFLICT (user_id)
                DO UPDATE SET expires_at = EXCLUDED.expires_at
                RETURNING expires_at
            `,
                [input.userId],
            );
            expiry = asDate(changed.rows[0]?.expires_at);
            if (!expiry) throw new Error('Failed to persist contribution restriction');
        }
        await client.query('COMMIT');
        committed = true;
        return {
            userId: input.userId,
            previousMode: oldMode,
            mode: input.mode,
            restrictionExpiresAt: expiry?.toISOString() ?? null,
        };
    } catch (error) {
        if (!committed) {
            try {
                await client.query('ROLLBACK');
            } catch {
                /* best effort */
            }
        }
        throw error;
    }
}

/** Credential and opt-in gates apply at the external MCP entrypoint, never to tests. */
export async function setContributionAccess(input: unknown) {
    const parsed = SetContributionAccess_Input_Schema.parse(input);
    if (process.env.DB_CURATOR_ENABLE_ACCESS_ADMIN !== '1')
        throw new Error('Access administrator must be explicitly enabled by the operator');
    const connectionString = validateLocalConnectionUrl(process.env.DB_CURATOR_ACCESS_ADMIN_URL);
    const pool = new Pool({
        connectionString,
        max: 1,
        connectionTimeoutMillis: 5000,
        statement_timeout: 10000,
        application_name: 'iron_bro_local_access_admin',
    });
    try {
        const client = await pool.connect();
        try {
            await assertAccessAdminRole(client);
            return await applyContributionAccess(client, parsed);
        } finally {
            client.release();
        }
    } finally {
        await pool.end();
    }
}
