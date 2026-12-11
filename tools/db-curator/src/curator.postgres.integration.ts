import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { Pool } from 'pg';

import { applyContributionAccess, assertAccessAdminRole } from './accessAdmin.js';
import { applyChanges, connect, previewChanges } from './curator.js';
import { getEntity } from './getEntity.js';
import { AUDIT_ROOT, PENDING_ROOT } from './queue.js';
import { applyRelationshipChanges, previewRelationshipChanges } from './relationships.js';
import { RELATIONSHIPS_ROOT } from './relationships.queue.js';

const enabled = process.env.DB_CURATOR_E2E === '1';
const databaseUrl = process.env.DATABASE_URL;
const curatorUrl = process.env.DB_CURATOR_DATABASE_URL;
const accessAdminUrl = process.env.DB_CURATOR_ACCESS_ADMIN_URL;

test(
    'real restricted PostgreSQL roles: inserts, FKs, update, rollback, links, access admin and cleanup',
    { skip: !enabled },
    async () => {
        if (!databaseUrl || !curatorUrl || !accessAdminUrl)
            throw new Error('DB Curator E2E requires DATABASE_URL and both restricted role URLs');
        // No URL is allowed to escape the disposable CI database, regardless of
        // the operator's override flags or connection-string query parameters.
        for (const database of [databaseUrl, curatorUrl, accessAdminUrl]) {
            const parsed = new URL(database);
            if (
                parsed.pathname !== '/iron_bro_test' ||
                !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname) ||
                parsed.searchParams.size > 0
            )
                throw new Error('DB Curator integration tests require the disposable loopback iron_bro_test DB');
        }

        const admin = new Pool({ connectionString: databaseUrl, max: 1 });
        const suffix = randomUUID().slice(0, 12);
        const signalSlug = 'curator-e2e-signal-' + suffix;
        const setSlug = 'curator-e2e-set-' + suffix;
        const conflictSetSlug = 'curator-e2e-conflict-' + suffix;
        const conflictSourceSlug = 'curator-e2e-invalid-' + suffix;
        const uniqueUrl = 'https://example.org/curator-e2e/' + suffix;
        const sharedUrl = 'https://example.org/curator-shared/' + suffix;
        const batchSetSlug = 'curator-book-ref-' + suffix;
        const paths: string[] = [];

        async function pending(table: string, operation: string, key: string, payload: unknown): Promise<string> {
            const dir = join(PENDING_ROOT, table, operation);
            await mkdir(dir, { recursive: true });
            const path = join(dir, key + '.json');
            await writeFile(path, JSON.stringify(payload) + '\n', { flag: 'wx' });
            paths.push(path);
            return path;
        }

        async function relationship(name: string, fromId: string, toTable: string, toId: string, operation: string) {
            await mkdir(RELATIONSHIPS_ROOT, { recursive: true });
            const path = join(RELATIONSHIPS_ROOT, name + '.json');
            await writeFile(
                path,
                JSON.stringify({
                    from: { table: 'signals', entityId: fromId },
                    to: { table: toTable, entityId: toId },
                    operation,
                }) + '\n',
                { flag: 'wx' },
            );
            paths.push(path);
            return path;
        }

        let userId: string | undefined;
        let sourceId: string | undefined;
        try {
            // No code path in this test uses the PostgreSQL superuser for a
            // curator mutation: admin is only a fixture provider and inspector.
            const user = await admin.query<{ id: string }>(
                'INSERT INTO users (auth_issuer, auth_subject) VALUES ($1, $2) RETURNING id',
                ['curator-e2e', suffix],
            );
            userId = user.rows[0].id;

            const source = await admin.query<{ id: string }>(
                'INSERT INTO sources (type, title, url) VALUES ($1, $2, $3) RETURNING id',
                ['article', 'Curator fixture source', uniqueUrl],
            );
            sourceId = source.rows[0].id;
            const affiliated = await admin.query<{ id: string }>(
                'INSERT INTO signal_sets (slug, name, type) VALUES ($1,$2,$3) RETURNING id',
                ['curator-affiliation-' + suffix, 'Auto-affiliated set', 'other'],
            );
            const affiliatedSetId = affiliated.rows[0].id;

            const { pool: curatorPool, client } = await connect();
            try {
                const role = await client.query<{ current_user: string }>('SELECT current_user');
                assert.equal(role.rows[0]?.current_user, 'iron_bro_curator');
                await assert.rejects(
                    client.query('SELECT reporter_user_id FROM signals LIMIT 1'),
                    (error: unknown) => (error as { code?: string }).code === '42501',
                );
                await assert.rejects(
                    client.query('DELETE FROM signals WHERE slug = $1', [signalSlug]),
                    (error: unknown) => (error as { code?: string }).code === '42501',
                );
                await assert.rejects(
                    client.query('INSERT INTO users (auth_issuer, auth_subject) VALUES ($1, $2)', [
                        'forbidden',
                        suffix,
                    ]),
                    (error: unknown) => (error as { code?: string }).code === '42501',
                );
            } finally {
                client.release();
                await curatorPool.end();
            }

            await pending('signal_sets', 'insert', setSlug, {
                slug: setSlug,
                name: 'Curator test set',
                type: 'other',
            });
            await pending('signals', 'insert', signalSlug, {
                slug: signalSlug,
                name: 'Curator test signal',
                summary: 'A minimal signal for curator integration testing',
                source: 'human',
                category: 'CDQ',
                areas: ['backend'],
                problem: 'A pattern is suspicious',
                consequences: 'The pattern may cause problems',
                detection: 'Review this pattern',
                recommendations: 'Investigate before making changes',
                exceptions: 'Not applicable to all codebases',
            });
            await pending('signal_set_members', 'insert', 'e2e-link-' + suffix, {
                setSlug,
                signalSlug,
            });
            const selection = { tables: ['signals', 'signal_sets', 'signal_set_members'] };
            const initial = await previewChanges(selection);
            assert.equal(initial.counts.insert, 3);
            const committed = await applyChanges({ ...selection, planId: initial.planId });
            assert.equal(committed.applied, true);
            assert.deepEqual(committed.cleanupErrors, []);
            assert.equal(committed.completed.length, 3);
            const audit = JSON.parse(await readFile(join(AUDIT_ROOT, committed.planId + '.json'), 'utf8'));
            assert.equal(audit.planId, committed.planId);
            for (const file of committed.completed) await assert.rejects(access(join(PENDING_ROOT, file.file)));

            const rows = await admin.query<{
                id: string;
                set_id: string;
                index: number;
                recommendations: string;
            }>(
                `
                SELECT s.id, m.set_id, s."index", s.recommendations
                FROM signals s
                JOIN signal_set_members m ON m.signal_id = s.id
                WHERE s.slug = $1
            `,
                [signalSlug],
            );
            assert.equal(rows.rows.length, 1);
            const signalId = rows.rows[0].id;
            const setId = rows.rows[0].set_id;
            assert.ok(rows.rows[0].index > 0, 'DB trigger must allocate a positive index');
            assert.equal(rows.rows[0].recommendations, 'Investigate before making changes');

            const current = await getEntity({ table: 'signals', entityId: signalId });
            assert.equal(current.entity.recommendations, 'Investigate before making changes');
            assert.equal(Object.hasOwn(current.entity, 'reporterUserId'), false);

            // Update by slug; an outdated preview must be rejected before writing.
            await pending('signals', 'update', signalSlug, { name: 'Curated signal name' });
            const updateSelection = { tables: ['signals'] };
            const before = await previewChanges(updateSelection);
            await admin.query('UPDATE signals SET name = $1 WHERE id = $2', ['Externally changed', signalId]);
            await assert.rejects(applyChanges({ ...updateSelection, planId: before.planId }), /STALE_PLAN/);
            const after = await previewChanges(updateSelection);
            assert.notEqual(after.planId, before.planId);
            const update = await applyChanges({ ...updateSelection, planId: after.planId });
            assert.equal(update.applied, true);
            const updated = await admin.query<{ name: string }>('SELECT name FROM signals WHERE id = $1', [signalId]);
            assert.equal(updated.rows[0].name, 'Curated signal name');

            // A database uniqueness failure after an earlier staged INSERT must
            // abort the entire apply transaction, without removing queue files.
            await pending('signal_sets', 'insert', conflictSetSlug, {
                slug: conflictSetSlug,
                name: 'Should be rolled back',
            });
            const conflictFile = await pending('sources', 'insert', conflictSourceSlug, {
                type: 'article',
                title: 'x'.repeat(301),
                url: 'https://example.org/curator-invalid/' + suffix,
            });
            const failingSelection = { tables: ['signal_sets', 'sources'] };
            const failingPreview = await previewChanges(failingSelection);
            await assert.rejects(
                applyChanges({ ...failingSelection, planId: failingPreview.planId }),
                (error: unknown) => (error as { code?: string }).code === '23514',
            );
            const absent = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_sets WHERE slug = $1',
                [conflictSetSlug],
            );
            assert.equal(absent.rows[0].count, '0', 'earlier INSERT must be rolled back');
            await access(conflictFile);
            await rm(join(PENDING_ROOT, 'signal_sets', 'insert', conflictSetSlug + '.json'), { force: true });
            await rm(conflictFile, { force: true });

            // Relationship MCP uses UUIDs, with real SERIALIZABLE transactions.
            await relationship('e2e-add-' + suffix, signalId, 'sources', sourceId, 'add');
            const link = await previewRelationshipChanges({});
            const linked = await applyRelationshipChanges({ planId: link.planId });
            assert.equal(linked.applied, true);
            assert.deepEqual(linked.cleanupErrors, []);
            const related = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_sources WHERE signal_id = $1 AND source_id = $2',
                [signalId, sourceId],
            );
            assert.equal(related.rows[0].count, '1');
            // A URL may be shared across distinct source types. The Curator must
            // create a book alongside its set and link in the SAME atomic batch.
            await admin.query('INSERT INTO sources (type,title,url) VALUES ($1,$2,$3)', [
                'article',
                'Article using the same URL',
                sharedUrl,
            ]);
            await pending('sources', 'insert', 'e2e-book-' + suffix, {
                type: 'book',
                title: 'Book using shared URL',
                url: sharedUrl,
            });
            await pending('signal_sets', 'insert', batchSetSlug, {
                slug: batchSetSlug,
                name: 'Book-linked set',
                type: 'book',
                sourceRef: 'book|' + sharedUrl,
            });
            await pending('signal_sources', 'insert', 'e2e-book-link-' + suffix, {
                signalSlug,
                sourceRef: 'book|' + sharedUrl,
            });
            const batchSelection = { tables: ['signal_sets', 'sources', 'signal_sources'] };
            const batchPreview = await previewChanges(batchSelection);
            assert.equal(batchPreview.counts.insert, 3);
            assert.equal((await applyChanges({ ...batchSelection, planId: batchPreview.planId })).applied, true);
            const batchRows = await admin.query<{ source_id: string; book_id: string }>(
                `SELECT ss.source_id, s.id AS book_id FROM signal_sets ss
                 JOIN sources s ON s.id=ss.source_id
                 WHERE ss.slug=$1 AND s.type='book' AND s.url=$2`,
                [batchSetSlug, sharedUrl],
            );
            assert.equal(batchRows.rows.length, 1, 'new set resolves newly inserted book source');
            assert.equal(batchRows.rows[0].source_id, batchRows.rows[0].book_id);
            const sharedSources = await admin.query<{ type: string }>(
                'SELECT type FROM sources WHERE url=$1 ORDER BY type',
                [sharedUrl],
            );
            assert.deepEqual(
                sharedSources.rows.map((x) => x.type),
                ['article', 'book'],
            );
            const batchLink = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_sources WHERE signal_id=$1 AND source_id=$2',
                [signalId, batchRows.rows[0].book_id],
            );
            assert.equal(batchLink.rows[0].count, '1');

            // Trigger must propagate source affiliations to another Signal Set.
            await pending('sources', 'update', sourceId, { affiliations: [affiliatedSetId] });
            const sourceSelection = { tables: ['sources'] };
            const sourcePreview = await previewChanges(sourceSelection);
            assert.equal((await applyChanges({ ...sourceSelection, planId: sourcePreview.planId })).applied, true);
            const autoMember = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_set_members WHERE set_id = $1 AND signal_id = $2',
                [affiliatedSetId, signalId],
            );
            assert.equal(autoMember.rows[0].count, '1');

            await relationship('e2e-remove-' + suffix, signalId, 'sources', sourceId, 'remove');
            const unlink = await previewRelationshipChanges({});
            const removed = await applyRelationshipChanges({ planId: unlink.planId });
            assert.equal(removed.applied, true);
            const unlinked = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_sources WHERE signal_id = $1 AND source_id = $2',
                [signalId, sourceId],
            );
            assert.equal(unlinked.rows[0].count, '0');
            const retainedMember = await admin.query<{ count: string }>(
                'SELECT count(*)::text AS count FROM signal_set_members WHERE set_id = $1 AND signal_id = $2',
                [affiliatedSetId, signalId],
            );
            assert.equal(retainedMember.rows[0].count, '1', 'unlink never removes previously earned membership');

            // Separate role: cannot edit catalog but can change contribution access.
            const accessPool = new Pool({ connectionString: accessAdminUrl, max: 1 });
            try {
                const accessClient = await accessPool.connect();
                try {
                    await assertAccessAdminRole(accessClient);
                    await assert.rejects(
                        accessClient.query('UPDATE signals SET name = $1 WHERE id = $2', ['unauthorized', signalId]),
                        (error: unknown) => (error as { code?: string }).code === '42501',
                    );
                    const restrict = await applyContributionAccess(accessClient, {
                        userId,
                        mode: 'ainakin-slopwalker',
                    });
                    assert.equal(restrict.mode, 'ainakin-slopwalker');
                    assert.ok(restrict.restrictionExpiresAt);
                    const restriction = await admin.query<{ expires_at: Date }>(
                        'SELECT expires_at FROM contribution_restrictions WHERE user_id = $1',
                        [userId],
                    );
                    assert.equal(restriction.rows.length, 1);
                    const restore = await applyContributionAccess(accessClient, {
                        userId,
                        mode: 'the-high-ground',
                    });
                    assert.equal(restore.previousMode, 'ainakin-slopwalker');
                    const cleared = await admin.query<{ count: string }>(
                        'SELECT count(*)::text AS count FROM contribution_restrictions WHERE user_id = $1',
                        [userId],
                    );
                    assert.equal(cleared.rows[0].count, '0');
                } finally {
                    accessClient.release();
                }
            } finally {
                await accessPool.end();
            }
            assert.ok(setId, 'new relation must resolve both DB-generated UUIDs');
        } finally {
            for (const path of paths) await rm(path, { force: true }).catch(() => undefined);
            await admin
                .query('DELETE FROM signal_sources WHERE signal_id IN (SELECT id FROM signals WHERE slug = $1)', [
                    signalSlug,
                ])
                .catch(() => undefined);
            await admin
                .query('DELETE FROM signal_set_members WHERE signal_id IN (SELECT id FROM signals WHERE slug = $1)', [
                    signalSlug,
                ])
                .catch(() => undefined);
            await admin.query('DELETE FROM signals WHERE slug = $1', [signalSlug]).catch(() => undefined);
            if (sourceId) await admin.query('DELETE FROM sources WHERE id = $1', [sourceId]).catch(() => undefined);
            await admin.query('DELETE FROM sources WHERE url = $1', [sharedUrl]).catch(() => undefined);
            await admin
                .query('DELETE FROM signal_sets WHERE slug = ANY($1::text[])', [
                    [setSlug, conflictSetSlug, batchSetSlug, 'curator-affiliation-' + suffix],
                ])
                .catch(() => undefined);
            if (userId) await admin.query('DELETE FROM users WHERE id = $1', [userId]).catch(() => undefined);
            await admin.end();
        }
    },
);
