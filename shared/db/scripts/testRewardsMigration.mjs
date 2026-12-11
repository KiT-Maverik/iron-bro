import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.REWARDS_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) throw new Error('Use a disposable PostgreSQL URL in REWARDS_MIGRATION_TEST_DATABASE_URL');
const migration = await readFile(new URL('./migrateRewards.sql', import.meta.url), 'utf8');
const { Client } = pg;

async function withExistingDatabase(run) {
    const client = new Client({ connectionString });
    await client.connect();
    const schema = 'rewards_upgrade_' + randomUUID().replaceAll('-', '');
    try {
        await client.query('CREATE SCHEMA "' + schema + '"');
        await client.query('SET search_path TO "' + schema + '"');
        await client.query('CREATE TYPE owner_superuser_scope AS ENUM (\'password:change\')');
        await client.query('CREATE TABLE meatbags (id uuid PRIMARY KEY)');
        await run(client);
    } finally {
        await client.query('ROLLBACK').catch(() => {});
        await client.query('SET search_path TO public').catch(() => {});
        await client.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE').catch(() => {});
        await client.end();
    }
}

test('fresh database initialization includes task seeding after ownership setup', async () => {
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
    const script = manifest.scripts['db:init:fresh'];
    const owner = script.indexOf('scripts/migrateIronbroOwnership.sql');
    const rewards = script.indexOf('scripts/migrateRewards.sql');
    const verify = script.indexOf('npm run db:verify');
    assert.ok(owner >= 0 && rewards > owner && verify > rewards,
        'A new database must seed reward tasks before verifying readiness');
});

test('forward migration preserves existing owners and seeds five idempotent tasks', async () => {
    await withExistingDatabase(async (client) => {
        const ownerId = randomUUID();
        await client.query('INSERT INTO meatbags(id) VALUES ($1)', [ownerId]);
        await client.query(migration);
        await client.query(migration);
        const tasks = await client.query(
            'SELECT slug, cooldown_seconds, action_url FROM reward_tasks ORDER BY slug',
        );
        assert.equal(tasks.rows.length, 5);
        assert.equal(tasks.rows.filter((task) => task.cooldown_seconds === 604800).length, 2);
        assert.equal(tasks.rows.filter((task) => task.cooldown_seconds === null).length, 3);
        assert.equal(
            tasks.rows.find((task) => task.slug === 'join-moltbook').action_url,
            'https://www.moltbook.com/m/ironbrofamily',
        );
        assert.equal(
            tasks.rows.find((task) => task.slug === 'connect-linkedin').action_url,
            'https://www.linkedin.com/in/orlovn/',
        );
        assert.equal(
            (await client.query('SELECT id FROM meatbags')).rows[0].id,
            ownerId,
        );
        assert.deepEqual(
            (await client.query("SELECT enumlabel FROM pg_enum WHERE enumtypid = 'owner_superuser_scope'::regtype AND enumlabel = 'rewards:manage'")).rows.map((row) => row.enumlabel),
            ['rewards:manage'],
        );
        const taskId = (await client.query("SELECT id FROM reward_tasks WHERE slug = 'join-moltbook'")).rows[0].id;
        const submissionId = (await client.query(
            'INSERT INTO task_completions (task_id, meatbag_id) VALUES ($1,$2) RETURNING id',
            [taskId, ownerId],
        )).rows[0].id;
        await assert.rejects(client.query(
            'INSERT INTO task_completions (task_id, meatbag_id) VALUES ($1,$2)',
            [taskId, ownerId],
        ), { code: '23505' });
        const [indexed] = (await client.query(
            "SELECT count(*)::int AS n FROM pg_index WHERE indexrelid = 'reward_coupon_code_redemptions_request_key_uq'::regclass AND indisunique",
        )).rows;
        assert.equal(indexed.n, 1, 'Redemption retry index must be installed');
        const couponId = (await client.query(
            "INSERT INTO reward_coupons(meatbag_id,type,task_completion_id) VALUES($1,'restore_high_ground',$2) RETURNING id",
            [ownerId, submissionId],
        )).rows[0].id;
        await assert.rejects(client.query(
            "INSERT INTO reward_coupons(meatbag_id,type,task_completion_id) VALUES($1,'restore_high_ground',$2)",
            [ownerId, submissionId],
        ), { code: '23505' });
        // The failed INSERT rolls back only its implicit statement transaction.
        const preserved = await client.query('SELECT count(*)::int AS n FROM reward_coupons');
        assert.equal(preserved.rows[0].n, 1);
        assert.ok(couponId);
        const codeHash = 'a'.repeat(64);
        await client.query(
            "INSERT INTO reward_coupon_codes (code_hash,description,reward_type) VALUES ($1,'Check lifetime count','restore_high_ground')",
            [codeHash],
        );
        const code = await client.query('SELECT redemptions_count FROM reward_coupon_codes WHERE code_hash = $1', [codeHash]);
        assert.equal(code.rows[0].redemptions_count, 0);
    });
});

test('migration constraints reject invalid coupon types, weak digests, and negative limits', async () => {
    await withExistingDatabase(async (client) => {
        const ownerId = randomUUID();
        await client.query('INSERT INTO meatbags(id) VALUES ($1)', [ownerId]);
        await client.query(migration);
        await assert.rejects(client.query(
            "INSERT INTO reward_coupons(meatbag_id,type) VALUES ($1,'other')", [ownerId],
        ), { code: '23514' });
        await assert.rejects(client.query(
            "INSERT INTO reward_coupon_codes(code_hash,description,reward_type) VALUES('not-a-digest','invalid','restore_high_ground')",
        ), { code: '23514' });
        await assert.rejects(client.query(
            "INSERT INTO reward_coupon_codes(code_hash,description,reward_type,max_redemptions) VALUES($1,'invalid','restore_high_ground',-1)",
            ['a'.repeat(64)],
        ), { code: '23514' });
    });
});

test('deleting a Meatbag cleans personal rewards but preserves campaign lifetime redemption count', async () => {
    await withExistingDatabase(async (client) => {
        const meatbagId = randomUUID();
        await client.query('INSERT INTO meatbags(id) VALUES ($1)', [meatbagId]);
        await client.query(migration);
        const taskId = (await client.query("SELECT id FROM reward_tasks WHERE slug = 'join-moltbook'")).rows[0].id;
        const completionId = (await client.query(
            'INSERT INTO task_completions(task_id, meatbag_id) VALUES ($1,$2) RETURNING id',
            [taskId, meatbagId],
        )).rows[0].id;
        const couponId = (await client.query(
            "INSERT INTO reward_coupons(meatbag_id,type,task_completion_id) VALUES($1,'restore_high_ground',$2) RETURNING id",
            [meatbagId, completionId],
        )).rows[0].id;
        const [campaign] = (await client.query(
            "INSERT INTO reward_coupon_codes(code_hash,description,reward_type,redemptions_count) VALUES($1,'privacy','restore_high_ground',1) RETURNING id",
            ['b'.repeat(64)],
        )).rows;
        await client.query(
            'INSERT INTO reward_coupon_code_redemptions(coupon_code_id, meatbag_id, coupon_id) VALUES($1,$2,$3)',
            [campaign.id, meatbagId, couponId],
        );
        await client.query('DELETE FROM meatbags WHERE id = $1', [meatbagId]);
        for (const table of ['task_completions', 'reward_coupons', 'reward_coupon_code_redemptions']) {
            assert.equal(
                (await client.query('SELECT count(*)::int AS n FROM ' + table)).rows[0].n,
                0,
                table + ' must not retain deleted-owner data',
            );
        }
        const [remaining] = (await client.query(
            'SELECT redemptions_count FROM reward_coupon_codes WHERE id=$1',
            [campaign.id],
        )).rows;
        assert.equal(remaining.redemptions_count, 1);
        // Check idempotence with the already-correct foreign key actions.
        await client.query(migration);
    });
});
