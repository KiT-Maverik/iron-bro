import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { z } from 'zod';

/** Called only with IDs returned after a successful import transaction. */
export async function writeCreatorSignalIds(
    outputPath: string,
    creatorSlugs: ReadonlySet<string>,
    signalIds: ReadonlyMap<string, string>,
): Promise<void> {
    assert.ok(creatorSlugs.size > 0, 'Expected creator-attributed signals');
    const report = Object.fromEntries(
        [...creatorSlugs].sort().map((slug) => [slug, z.uuid().parse(signalIds.get(slug))]),
    );
    assert.equal(new Set(Object.values(report)).size, creatorSlugs.size, 'Expected distinct persisted UUIDs');

    await mkdir(dirname(outputPath), { recursive: true });
    const temporary = `${outputPath}.${randomUUID()}.tmp`;
    try {
        await writeFile(temporary, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
        await rename(temporary, outputPath);
    } finally {
        await rm(temporary, { force: true });
    }
}
