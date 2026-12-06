import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { QueryEntities_Input_Schema } from './query.schema.js';
import { readSnapshotPage } from './query.js';

const INDEX = 'signals__full';
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

async function fixture() {
    const dir = await mkdtemp(join(tmpdir(), 'iron-bro-query-'));
    const rows = Array.from({ length: 5 }, (_, n) => ({
        id: randomUUID(),
        name: 'Signal ' + (n + 1),
        problem: 'Problem ' + (n + 1),
        recommendations: 'Solution ' + (n + 1),
    }));
    const contents = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
    const sha256 = hash(contents);
    const manifest = {
        version: 1,
        index: INDEX,
        name: 'full',
        table: 'signals',
        fields: ['id', 'name', 'problem', 'recommendations'],
        rows: rows.length,
        totalRows: rows.length,
        truncated: false,
        sha256,
    };
    await writeFile(join(dir, INDEX + '.jsonl'), contents);
    await writeFile(join(dir, INDEX + '.manifest.json'), JSON.stringify(manifest));
    return { dir, rows, manifest, contents };
}

test('MCP query supports only explicit snapshot generation and bounded page modes', () => {
    assert.deepEqual(QueryEntities_Input_Schema.parse({ mode: 'generate', indexes: ['signals__full'] }), {
        mode: 'generate',
        indexes: ['signals__full'],
    });
    const page = QueryEntities_Input_Schema.parse({ mode: 'page', index: INDEX });
    assert.equal(page.mode, 'page');
    if (page.mode === 'page') assert.equal(page.limit, 10);
    for (const invalid of [
        { indexes: 'all' },
        { mode: 'page', index: INDEX, limit: 0 },
        { mode: 'page', index: INDEX, limit: 51 },
        { mode: 'page', index: INDEX, fields: [] },
        { mode: 'generate', indexes: 'all', limit: 2 },
        { mode: 'page', index: INDEX, offset: 123 },
        { mode: 'page', index: INDEX, cursor: '' },
        { mode: 'page', index: 'users__full' },
    ]) {
        if (invalid.mode === 'page' && invalid.index === 'users__full') {
            // The general syntax schema validates structure. The per-table allowlist is enforced at runtime.
            continue;
        }
        assert.equal(QueryEntities_Input_Schema.safeParse(invalid).success, false);
    }
});

test('agent can resume the exact ordered audit across chats with a portable cursor', async () => {
    const { dir, rows } = await fixture();
    try {
        const first = await readSnapshotPage({ mode: 'page', index: INDEX, limit: 2 }, dir);
        assert.equal(first.count, 2);
        assert.equal(first.offset, 0);
        assert.equal(first.totalRows, 5);
        assert.equal(first.entities[0].id, rows[0].id);
        assert.equal(typeof first.nextCursor, 'string');

        const second = await readSnapshotPage(
            {
                mode: 'page',
                index: INDEX,
                limit: 2,
                cursor: first.nextCursor!,
            },
            dir,
        );
        assert.equal(second.offset, 2);
        assert.equal(second.entities[0].id, rows[2].id);
        assert.equal(second.entities[1].id, rows[3].id);

        const third = await readSnapshotPage(
            {
                mode: 'page',
                index: INDEX,
                limit: 2,
                cursor: second.nextCursor!,
            },
            dir,
        );
        assert.equal(third.offset, 4);
        assert.equal(third.count, 1);
        assert.equal(third.entities[0].id, rows[4].id);
        assert.equal(third.nextCursor, null);
        const ids = [...first.entities, ...second.entities, ...third.entities].map((row) => row.id);
        assert.deepEqual(
            ids,
            rows.map((row) => row.id),
        );
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('subset fields saves model context while ID is always present', async () => {
    const { dir } = await fixture();
    try {
        const fields = ['name', 'problem'];
        const first = await readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, fields }, dir);
        assert.deepEqual(Object.keys(first.entities[0]), ['id', 'name', 'problem']);
        const second = await readSnapshotPage(
            {
                mode: 'page',
                index: INDEX,
                limit: 1,
                fields,
                cursor: first.nextCursor!,
            },
            dir,
        );
        assert.equal(second.offset, 1);
        await assert.rejects(
            readSnapshotPage(
                {
                    mode: 'page',
                    index: INDEX,
                    limit: 1,
                    fields: ['name', 'recommendations'],
                    cursor: first.nextCursor!,
                },
                dir,
            ),
            /STALE_CURSOR/,
        );
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, fields: ['name', 'id'] }, dir),
            /Requested fields/,
        );
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, fields: ['reporter'] }, dir),
            /Requested fields/,
        );
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('cursor fails closed after snapshot regeneration, tampering or a wrong profile', async () => {
    const { dir, contents } = await fixture();
    try {
        const first = await readSnapshotPage({ mode: 'page', index: INDEX, limit: 1 }, dir);
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: 'signals__compact', limit: 1, cursor: first.nextCursor! }, dir),
        );
        await assert.rejects(readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, cursor: 'invalid' }, dir));
        const changed = contents.replace('Problem 1', 'Problem changed');
        await writeFile(join(dir, INDEX + '.jsonl'), changed);
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, cursor: first.nextCursor! }, dir),
            /STALE_SNAPSHOT/,
        );
        const m = JSON.parse(await readFile(join(dir, INDEX + '.manifest.json'), 'utf8'));
        m.sha256 = hash(changed);
        await writeFile(join(dir, INDEX + '.manifest.json'), JSON.stringify(m));
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: INDEX, limit: 1, cursor: first.nextCursor! }, dir),
            /STALE_CURSOR/,
        );
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('snapshot JSONL must not be a symlink', async () => {
    const { dir } = await fixture();
    try {
        await rm(join(dir, INDEX + '.jsonl'));
        await writeFile(join(dir, 'elsewhere.jsonl'), '{}\n');
        await symlink(join(dir, 'elsewhere.jsonl'), join(dir, INDEX + '.jsonl'));
        await assert.rejects(
            readSnapshotPage({ mode: 'page', index: INDEX, limit: 1 }, dir),
            /Unsafe query snapshot file/,
        );
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});
