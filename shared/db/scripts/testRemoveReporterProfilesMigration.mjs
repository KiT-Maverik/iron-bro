import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';

const connectionString = process.env.REPORTER_IDENTITY_MIGRATION_TEST_DATABASE_URL;
if (!connectionString) {
    throw new Error('REPORTER_IDENTITY_MIGRATION_TEST_DATABASE_URL must point to a disposable PostgreSQL database');
}
const { Client } = pg;
const expand = await readFile(new URL('./migrateRemoveReporterProfilesExpand.sql', import.meta.url), 'utf8');
const contract = await readFile(new URL('./migrateRemoveReporterProfilesContract.sql', import.meta.url), 'utf8');

async function withLegacyFixture(work) {
    const db = new Client({ connectionString });
    const schema = 'privacy_cleanup_' + randomUUID().replaceAll('-', '');
    const account = randomUUID();
    const other = randomUUID();
    const signalId = randomUUID();
    const proposalId = randomUUID();
    const publicationId = randomUUID();
    const reviewId = randomUUID();
    const feedbackId = randomUUID();
    await db.connect();
    try {
        await db.query('CREATE SCHEMA "' + schema + '"');
        await db.query('SET search_path TO "' + schema + '"');
        await db.query('CREATE TABLE users (id uuid PRIMARY KEY)');
        await db.query(
            'CREATE TABLE ironbros (user_id uuid PRIMARY KEY REFERENCES users(id), username text NOT NULL UNIQUE, display_name text NOT NULL)',
        );
        await db.query(
            'CREATE TABLE reporter_profiles (user_id uuid PRIMARY KEY REFERENCES users(id), display_name text, first_name text, last_name text, linkedin_id text)',
        );
        await db.query(`
            CREATE TABLE signals (
                id uuid PRIMARY KEY, reporter_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL,
                reporter jsonb, CONSTRAINT signals_reporter_object
                CHECK (reporter IS NULL OR jsonb_typeof(reporter) = 'object')
            )
        `);
        await db.query(`
            CREATE TABLE signal_proposals (
                id uuid PRIMARY KEY, reporter_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL,
                reporter jsonb, CONSTRAINT signal_proposals_reporter_object
                CHECK (reporter IS NULL OR jsonb_typeof(reporter) = 'object')
            )
        `);
        await db.query(`
            CREATE TABLE signal_publication_proposals (
                id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id),
                reporter_profile_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL,
                CONSTRAINT signal_pub_proposals_credit_owner
                CHECK (reporter_profile_user_id IS NULL OR reporter_profile_user_id = user_id)
            )
        `);
        await db.query(
            'CREATE TABLE review_sessions (id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id))',
        );
        await db.query(`
            CREATE TABLE platform_feedback (
                id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id),
                message text NOT NULL, reporter_profile_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL,
                CONSTRAINT platform_feedback_profile_owner_valid
                CHECK (reporter_profile_user_id IS NULL OR reporter_profile_user_id=user_id)
            )
        `);
        await db.query('INSERT INTO users(id) VALUES ($1), ($2)', [account, other]);
        await db.query(
            "INSERT INTO ironbros(user_id,username,display_name) VALUES($1,'legacy-credit','Former Human'),($2,'known-agent','Good Agent')",
            [account, other],
        );
        await db.query(
            "INSERT INTO reporter_profiles(user_id,display_name,first_name,last_name,linkedin_id) VALUES ($1,'Former Human','Ada','Private','private-handle')",
            [account],
        );
        const pii = { firstName: 'Ada', lastName: 'Private', linkedinId: 'private-handle' };
        await db.query('INSERT INTO signals(id,reporter_user_id,reporter) VALUES ($1,$2,$3::jsonb)', [
            signalId,
            account,
            JSON.stringify(pii),
        ]);
        await db.query('INSERT INTO signal_proposals(id,reporter_user_id,reporter) VALUES ($1,$2,$3::jsonb)', [
            proposalId,
            account,
            JSON.stringify(pii),
        ]);
        await db.query(
            'INSERT INTO signal_publication_proposals(id,user_id,reporter_profile_user_id) VALUES ($1,$2,$2)',
            [publicationId, account],
        );
        await db.query('INSERT INTO review_sessions(id,user_id) VALUES ($1,$2)', [reviewId, account]);
        await db.query(
            "INSERT INTO platform_feedback(id,user_id,reporter_profile_user_id,message) VALUES ($1,$2,$2,'A durable private feedback note')",
            [feedbackId, account],
        );
        await work(db, { account, other, signalId, proposalId, publicationId, reviewId, feedbackId });
    } finally {
        await db.query('ROLLBACK').catch(() => {});
        await db.query('SET search_path TO public').catch(() => {});
        await db.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE').catch(() => {});
        await db.end();
    }
}

test('populated expand/contract preserves agent credit, reviews and UUIDs while irreversibly purging human PII', async () => {
    await withLegacyFixture(async (db, ids) => {
        await db.query(expand);
        await db.query(expand); // safe partial-deploy retry
        assert.notEqual((await db.query("SELECT to_regclass('reporter_profiles') AS r")).rows[0].r, null);
        assert.equal(
            (
                await db.query('SELECT credited_ironbro_user_id FROM signal_publication_proposals WHERE id=$1', [
                    ids.publicationId,
                ])
            ).rows[0].credited_ironbro_user_id,
            ids.account,
        );
        await db.query(contract);
        await db.query(contract); // safe contract retry
        assert.equal((await db.query("SELECT to_regclass('reporter_profiles') AS r")).rows[0].r, null);
        const signal = (await db.query('SELECT id,reporter_user_id,reporter FROM signals WHERE id=$1', [ids.signalId]))
            .rows[0];
        assert.deepEqual(signal, { id: ids.signalId, reporter_user_id: ids.account, reporter: null });
        const proposal = (
            await db.query('SELECT id,reporter_user_id,reporter FROM signal_proposals WHERE id=$1', [ids.proposalId])
        ).rows[0];
        assert.deepEqual(proposal, { id: ids.proposalId, reporter_user_id: ids.account, reporter: null });
        const pub = (
            await db.query('SELECT id,user_id,credited_ironbro_user_id FROM signal_publication_proposals WHERE id=$1', [
                ids.publicationId,
            ])
        ).rows[0];
        assert.deepEqual(pub, { id: ids.publicationId, user_id: ids.account, credited_ironbro_user_id: ids.account });
        assert.equal(
            (await db.query('SELECT user_id FROM review_sessions WHERE id=$1', [ids.reviewId])).rows[0].user_id,
            ids.account,
        );
        const feedback = (await db.query('SELECT user_id,message FROM platform_feedback WHERE id=$1', [ids.feedbackId]))
            .rows[0];
        assert.deepEqual(feedback, { user_id: ids.account, message: 'A durable private feedback note' });
        assert.equal(
            (
                await db.query(`
            SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
              AND table_name='platform_feedback' AND column_name='reporter_profile_user_id'
        `)
            ).rows.length,
            0,
        );
        assert.deepEqual(
            (await db.query('SELECT display_name FROM ironbros ORDER BY username')).rows.map((row) => row.display_name),
            ['Good Agent', 'Iron Bro'],
        );
        await assert.rejects(
            db.query('UPDATE signals SET reporter=\'{"firstName":"leak"}\'::jsonb WHERE id=$1', [ids.signalId]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query('UPDATE signal_proposals SET reporter=\'{"linkedinId":"leak"}\'::jsonb WHERE id=$1', [
                ids.proposalId,
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query('UPDATE signal_publication_proposals SET credited_ironbro_user_id=$1 WHERE id=$2', [
                ids.other,
                ids.publicationId,
            ]),
            { code: '23514' },
        );
        await assert.rejects(
            db.query('UPDATE signal_publication_proposals SET credited_ironbro_user_id=$1 WHERE id=$2', [
                randomUUID(),
                ids.publicationId,
            ]),
            // An invalid account credit fails the stricter owner equality CHECK
            // before PostgreSQL needs to evaluate the agent-credit FK.
            { code: '23514' },
        );
    });
});

test('unexpected legacy dependency aborts destructive contract transaction without losing source data', async () => {
    await withLegacyFixture(async (db, ids) => {
        await db.query(expand);
        await db.query('CREATE VIEW human_name_backup_dependency AS SELECT first_name FROM reporter_profiles');
        await assert.rejects(db.query(contract), { code: '2BP01' });
        await db.query('ROLLBACK');
        assert.notEqual((await db.query("SELECT to_regclass('reporter_profiles') AS r")).rows[0].r, null);
        assert.equal(
            (await db.query('SELECT reporter FROM signals WHERE id=$1', [ids.signalId])).rows[0].reporter.firstName,
            'Ada',
        );
        await db.query('DROP VIEW human_name_backup_dependency');
        await db.query(contract);
        assert.equal((await db.query("SELECT to_regclass('reporter_profiles') AS r")).rows[0].r, null);
    });
});

test('expand rejects orphaned legacy credit rather than destroying author attribution', async () => {
    await withLegacyFixture(async (db, ids) => {
        // Simulate missed migrateAgentIdentity.sql; the old personal FK still
        // validates, but the new public agent identity has not been backfilled.
        await db.query('DELETE FROM ironbros WHERE user_id=$1', [ids.account]);
        await assert.rejects(db.query(expand), /Backfill migrateAgentIdentity.sql before expanding/);
        await db.query('ROLLBACK');
        const record = (await db.query('SELECT reporter_user_id,reporter FROM signals WHERE id=$1', [ids.signalId]))
            .rows[0];
        assert.equal(record.reporter_user_id, ids.account);
        assert.equal(record.reporter.firstName, 'Ada');
        assert.notEqual((await db.query("SELECT to_regclass('reporter_profiles') AS r")).rows[0].r, null);
        const column = await db.query(`
            SELECT 1 FROM information_schema.columns
            WHERE table_schema=current_schema() AND table_name='signal_publication_proposals'
              AND column_name='credited_ironbro_user_id'
        `);
        assert.equal(column.rows.length, 0, 'failed expand must roll back its schema changes');
    });
});
