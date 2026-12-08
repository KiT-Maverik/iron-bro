import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PoolClient } from 'pg';
import { SetContributionAccess_Input_Schema, applyContributionAccess, assertAccessAdminRole } from './accessAdmin.js';

const USER = '11111111-1111-4111-8111-111111111111';

test('contribution access contract accepts only internal UUID plus canonical tier', () => {
    assert.deepEqual(
        SetContributionAccess_Input_Schema.parse({
            userId: USER,
            mode: 'the-high-ground',
        }),
        { userId: USER, mode: 'the-high-ground' },
    );
    for (const bad of [
        { userId: 'someone@example.com', mode: 'the-high-ground' },
        { userId: USER, mode: 'admin' },
        { userId: USER, mode: 'ainakin-slopwalker', expiresAt: '2099-01-01' },
    ])
        assert.equal(SetContributionAccess_Input_Schema.safeParse(bad).success, false);
});

test('access administrator enforces a separate narrowly permissioned PostgreSQL role', async () => {
    const good = {
        name: 'iron_bro_access_admin',
        rolsuper: false,
        rolcreatedb: false,
        rolcreaterole: false,
        can_create: false,
        user_owner: false,
        restriction_owner: false,
    };
    const rights = {
        can_read_user: true,
        can_lock_user: true,
        can_read_expiry: true,
        can_insert_restriction: true,
        can_update_restriction: true,
        can_delete_restriction: true,
        can_insert_user: false,
        can_delete_user: false,
        can_change_identity: false,
    };
    function fake(role: typeof good, perms = rights, unsafe = false) {
        return {
            query: async (sql: string) => {
                if (sql.includes('FROM pg_roles')) return { rows: [role] };
                if (sql.includes('AS can_read_user')) return { rows: [perms] };
                if (sql.includes('AS unsafe')) return { rows: [{ unsafe }] };
                throw new Error('Unexpected privileges query');
            },
        } as unknown as PoolClient;
    }
    await assertAccessAdminRole(fake(good));
    await assert.rejects(assertAccessAdminRole(fake({ ...good, name: 'iron_bro_curator' })), /dedicated/);
    await assert.rejects(assertAccessAdminRole(fake({ ...good, rolsuper: true })), /dedicated/);
    await assert.rejects(
        assertAccessAdminRole(fake(good, { ...rights, can_change_identity: true })),
        /narrowly scoped/,
    );
    await assert.rejects(assertAccessAdminRole(fake(good, rights, true)), /catalog mutation/);
});

function fakeDb(options: { exists?: boolean; previous?: Date | null; fail?: boolean } = {}) {
    const sql: string[] = [];
    const db = {
        query: async (query: string, params: unknown[] = []) => {
            sql.push(query);
            if (query.startsWith('BEGIN') || query === 'ROLLBACK' || query === 'COMMIT') return { rows: [] };
            assert.deepEqual(params, [USER], 'Every DML uses the validated internal UUID');
            if (query.startsWith('UPDATE "users"'))
                return {
                    rows: options.exists === false ? [] : [{ id: USER }],
                };
            if (query.startsWith('SELECT expires_at'))
                return {
                    rows:
                        options.previous === undefined || options.previous === null
                            ? []
                            : [{ expires_at: options.previous }],
                };
            if (query.startsWith('DELETE FROM')) return { rows: [] };
            if (query.includes('INSERT INTO "contribution_restrictions"')) {
                if (options.fail) throw new Error('simulated DB failure');
                return { rows: [{ expires_at: new Date(Date.now() + 86_400_000) }] };
            }
            throw new Error('Unexpected SQL query: ' + query);
        },
    } as unknown as PoolClient;
    return { db, sql };
}

test('High Ground removes only the restriction after the user row lock', async () => {
    const { db, sql } = fakeDb({ previous: new Date(Date.now() + 86_400_000) });
    const result = await applyContributionAccess(db, { userId: USER, mode: 'the-high-ground' });
    assert.equal(result.previousMode, 'ainakin-slopwalker');
    assert.equal(result.mode, 'the-high-ground');
    assert.equal(result.restrictionExpiresAt, null);
    assert.equal(sql[0], 'BEGIN ISOLATION LEVEL READ COMMITTED');
    assert.match(sql[1], /^UPDATE "users" SET created_at = created_at/);
    assert.match(sql[2], /^SELECT expires_at/);
    assert.match(sql[3], /^DELETE FROM "contribution_restrictions"/);
    assert.equal(sql.at(-1), 'COMMIT');
});

test('Ainakin Slopwalker refreshes an explicit 24-hour restriction transactionally', async () => {
    const { db, sql } = fakeDb();
    const result = await applyContributionAccess(db, { userId: USER, mode: 'ainakin-slopwalker' });
    assert.equal(result.previousMode, 'the-high-ground');
    assert.equal(result.mode, 'ainakin-slopwalker');
    assert.ok(result.restrictionExpiresAt);
    assert.match(sql[3], /INTERVAL '24 hours'/);
    assert.match(sql[3], /ON CONFLICT \(user_id\)/);
    assert.equal(sql.at(-1), 'COMMIT');
});

test('unknown user or failed change must rollback without updating permissions', async () => {
    const noUser = fakeDb({ exists: false });
    await assert.rejects(
        applyContributionAccess(noUser.db, { userId: USER, mode: 'the-high-ground' }),
        /USER_NOT_FOUND/,
    );
    assert.equal(noUser.sql.at(-1), 'ROLLBACK');
    assert.ok(!noUser.sql.some((q) => q.startsWith('DELETE FROM')));
    const broken = fakeDb({ fail: true });
    await assert.rejects(
        applyContributionAccess(broken.db, { userId: USER, mode: 'ainakin-slopwalker' }),
        /simulated DB failure/,
    );
    assert.equal(broken.sql.at(-1), 'ROLLBACK');
});
