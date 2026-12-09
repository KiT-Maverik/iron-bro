import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { Sources_Table, SignalProposalSources_Table, Users_Table } from '@iron-bro/db/restricted';
import { SIGNAL_SCORING_LOCK_NAMESPACE, SIGNAL_SCORING_LOCK_KEY } from '@iron-bro/db/safe';
import { AddSignal_Validation_Schema } from '@iron-bro/contracts/mcp';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import { proposeSignal } from './mcp.service.js';
import { findOrCreateSource } from './sourceCatalog.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Source catalog integration requires disposable DATABASE_URL');

let freeUser: string;
const unavailable = (code: string) => (error: unknown) => error instanceof McpHttpError && error.code === code;

before(async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'source-catalog-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(owner);
    freeUser = owner.id;
});
after(async () => {
    await closeDatabaseConnection();
});

test('canonical source proposals deduplicate concurrent and trusted matching URLs', async () => {
    const url = 'https://example.org/integration-canonical-source';
    const article = { type: 'article' as const, title: 'Canonical integration publication', url };
    const input = (source: typeof article | (typeof article)[]) =>
        AddSignal_Validation_Schema.parse({
            name: 'Reviewed bibliography proposal',
            summary: 'A submitted signal with an independent source',
            source: 'human',
            category: 'EFC',
            areas: ['backend'],
            languages: ['typescript'],
            frameworks: [],
            runtimes: [],
            ecosystems: [],
            tools: [],
            agentEnvironments: [],
            architectureStyles: [],
            description: null,
            problem: 'Duplicated bibliography sources waste audit effort',
            consequences: 'Unreliable source counts and attribution',
            detection: 'Inspect normalized source links',
            recommendations: 'Reuse canonical source identity',
            exceptions: 'Distinct sources need evidence of a different edition',
            supportingPublications: Array.isArray(source) ? source : [source],
            attributeToMyAccount: false,
        });
    const [first, second] = await Promise.all([
        proposeSignal(input(article), freeUser),
        proposeSignal(input(article), freeUser),
    ]);
    assert.notEqual(first.proposalId, second.proposalId);
    await proposeSignal(input(article), freeUser);
    const stored = await db.select().from(Sources_Table).where(eq(Sources_Table.url, url));
    assert.equal(stored.length, 1, 'concurrent requests must reuse canonical UUID');
    const links = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.sourceId, stored[0]!.id));
    assert.equal(links.length, 3);
    await assert.rejects(
        proposeSignal(input({ ...article, title: 'Unrelated article with same URL' }), freeUser),
        unavailable('PUBLICATION_CONFLICT'),
    );
    assert.equal((await db.select().from(Sources_Table).where(eq(Sources_Table.url, url))).length, 1);

    const trustedUrl = 'https://example.org/integration-trusted-article';
    const trustedArticle = { ...article, url: trustedUrl };
    const [trusted] = await db.insert(Sources_Table).values(trustedArticle).returning({ id: Sources_Table.id });
    assert.ok(trusted);
    const later = await proposeSignal(input(trustedArticle), freeUser);
    const trustedLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, later.proposalId));
    assert.equal(trustedLinks.length, 1);
    assert.equal(trustedLinks[0]!.sourceId, trusted.id);
    assert.equal((await db.select().from(Sources_Table).where(eq(Sources_Table.url, trustedUrl))).length, 1);

    // Two simultaneous proposals with reversed, already-existing Source lists
    // used to acquire per-Source advisory locks in opposite orders (AB/BA).
    const sourceA = { ...article, title: 'First lock identity', url: 'https://example.org/source-lock-a' };
    const sourceB = { ...article, title: 'Second lock identity', url: 'https://example.org/source-lock-b' };
    const existingSources = await db
        .insert(Sources_Table)
        .values([sourceA, sourceB])
        .returning({ id: Sources_Table.id });
    assert.equal(existingSources.length, 2);
    const [orderAB, orderBA] = await Promise.all([
        proposeSignal(input([sourceA, sourceB]), freeUser),
        proposeSignal(input([sourceB, sourceA]), freeUser),
    ]);
    for (const proposalId of [orderAB.proposalId, orderBA.proposalId]) {
        const linked = await db
            .select()
            .from(SignalProposalSources_Table)
            .where(eq(SignalProposalSources_Table.proposalId, proposalId));
        assert.equal(linked.length, 2, 'both canonical Sources must link without deadlock');
    }

    const root = 'https://source-canonical.example.org';
    const rootId = await db
        .insert(Sources_Table)
        .values({ ...article, url: root + '/' })
        .returning({ id: Sources_Table.id });
    const normalized = await proposeSignal(input({ ...article, url: root }), freeUser);
    const normalizedLinks = await db
        .select()
        .from(SignalProposalSources_Table)
        .where(eq(SignalProposalSources_Table.proposalId, normalized.proposalId));
    assert.equal(normalizedLinks[0]?.sourceId, rootId[0]?.id);
    assert.equal(
        (
            await db
                .select()
                .from(Sources_Table)
                .where(eq(Sources_Table.url, root + '/'))
        ).length,
        1,
    );
});

test('source lookup waits for the global scoring lock before locking Source rows', async () => {
    const uniqueUrl = 'https://example.org/source-row-lock-' + randomUUID();
    const payload = { type: 'article' as const, title: 'Global lock before Source row', url: uniqueUrl };
    const [source] = await db.insert(Sources_Table).values(payload).returning({ id: Sources_Table.id });
    const locker = await postgres.pool.connect();
    let pending: Promise<unknown> | undefined;
    let publishPid: (pid: number) => void = () => undefined;
    const pidReady = new Promise<number>((resolve) => {
        publishPid = resolve;
    });
    try {
        await locker.query('BEGIN');
        await locker.query('SELECT pg_advisory_xact_lock($1, $2)', [
            SIGNAL_SCORING_LOCK_NAMESPACE,
            SIGNAL_SCORING_LOCK_KEY,
        ]);
        pending = db.transaction(async (tx) => {
            const result = await tx.execute(sql`SELECT pg_backend_pid()::integer AS pid`);
            publishPid(Number(result.rows[0]?.pid));
            assert.equal(await findOrCreateSource(tx, payload), source.id);
        });
        const pid = await pidReady;
        let waiting = false;
        for (let attempt = 0; attempt < 120; attempt++) {
            const state = await locker.query('SELECT wait_event_type, wait_event FROM pg_stat_activity WHERE pid=$1', [
                pid,
            ]);
            if (state.rows[0]?.wait_event_type === 'Lock' && state.rows[0]?.wait_event === 'advisory') {
                waiting = true;
                break;
            }
            await new Promise((resolve) => setTimeout(resolve, 25));
        }
        assert.equal(waiting, true, 'citation lookup must wait on scoring lock before reading/locking its source');
        const locked = await locker.query('SELECT id FROM sources WHERE id=$1 FOR UPDATE NOWAIT', [source.id]);
        assert.equal(locked.rows.length, 1, 'the blocked lookup must not already hold a Source row lock');
    } finally {
        await locker.query('ROLLBACK').catch(() => undefined);
        if (pending) await pending;
        locker.release();
        await db.delete(Sources_Table).where(eq(Sources_Table.id, source.id));
    }
});
