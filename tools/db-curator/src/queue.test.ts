import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, symlink, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readPending } from './queue.js';

test('queue loads allowlisted insert/update JSON files in dependency order', async () => {
    const root = await mkdtemp(join(tmpdir(), 'db-curator-'));
    try {
        await mkdir(join(root, 'signal_sets', 'insert'), { recursive: true });
        await mkdir(join(root, 'signal_set_members', 'insert'), { recursive: true });
        await writeFile(
            join(root, 'signal_sets', 'insert', 'set-a.json'),
            JSON.stringify({ slug: 'set-a', name: 'Set A' }),
        );
        await writeFile(
            join(root, 'signal_set_members', 'insert', 'a.json'),
            JSON.stringify({ setSlug: 'set-a', signalSlug: 'existing-signal' }),
        );
        const files = await readPending(['signal_set_members', 'signal_sets'], root);
        assert.deepEqual(
            files.map((file) => file.table),
            ['signal_sets', 'signal_set_members'],
        );
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test('queue refuses symlinks, unsafe file extensions and extra fields', async () => {
    const root = await mkdtemp(join(tmpdir(), 'db-curator-'));
    try {
        const folder = join(root, 'signal_sets', 'insert');
        await mkdir(folder, { recursive: true });
        await writeFile(join(root, 'payload.json'), '{"slug":"good","name":"Good"}');
        await symlink(join(root, 'payload.json'), join(folder, 'good.json'));
        await assert.rejects(readPending(['signal_sets'], root), /Unsafe or oversized/);
        await rm(join(folder, 'good.json'));
        await writeFile(join(folder, 'bad.txt'), '{}');
        await assert.rejects(readPending(['signal_sets'], root), /Unexpected queue file/);
        await rm(join(folder, 'bad.txt'));
        await writeFile(join(folder, 'bad.json'), '{"slug":"bad","name":"Bad","id":"untrusted"}');
        await assert.rejects(readPending(['signal_sets'], root), /Unrecognized key/);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});
