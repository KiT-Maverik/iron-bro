import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import type { z } from 'zod';
import { GENERATED_DIR, generateIndexes } from './indexes.js';
import { INDEX_COLUMNS, parseIndexName } from './indexes.schema.js';
import { QueryEntities_Input_Schema, SnapshotCursor_Schema, SnapshotManifest_Schema } from './query.schema.js';

type PageInput = Extract<z.output<typeof QueryEntities_Input_Schema>, { mode: 'page' }>;
const MAX_PAGE_BYTES = 512 * 1024;

function hash(value: string): string {
    return createHash('sha256').update(value).digest('hex');
}

function decodeCursor(raw: string) {
    let json: unknown;
    try {
        json = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    } catch {
        throw new Error('INVALID_CURSOR: expected a base64url-encoded query cursor');
    }
    return SnapshotCursor_Schema.parse(json);
}

function encodeCursor(value: z.output<typeof SnapshotCursor_Schema>): string {
    return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

async function assertRegularFile(path: string, maxBytes?: number) {
    const stat = await lstat(path);
    if (!stat.isFile() || stat.isSymbolicLink() || (maxBytes !== undefined && stat.size > maxBytes))
        throw new Error('Unsafe query snapshot file: ' + path);
}

async function assertIndexDir(dir: string) {
    const stat = await lstat(dir);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Unsafe query snapshot directory: ' + dir);
}

/**
 * Reads from a frozen JSONL snapshot, not from a mutable live SQL result.
 * SHA-256 binds a chat-transferable cursor to the exact snapshot and fields.
 * The complete file is streamed and verified before returning any page.
 */
export async function readSnapshotPage(input: PageInput, outputDir = GENERATED_DIR) {
    const { index, table } = parseIndexName(input.index);
    await assertIndexDir(outputDir);
    const dataPath = join(outputDir, index + '.jsonl');
    const manifestPath = join(outputDir, index + '.manifest.json');
    await assertRegularFile(dataPath);
    await assertRegularFile(manifestPath, 32 * 1024);
    const manifest = SnapshotManifest_Schema.parse(JSON.parse(await readFile(manifestPath, 'utf8')));
    if (manifest.index !== index || manifest.table !== table || manifest.fields[0] !== 'id')
        throw new Error('Snapshot manifest identity does not match requested profile');
    const registry = INDEX_COLUMNS[table] as Record<string, string>;
    if (
        new Set(manifest.fields).size !== manifest.fields.length ||
        manifest.fields.some((field) => !Object.prototype.hasOwnProperty.call(registry, field))
    )
        throw new Error('Unsafe columns in snapshot manifest');
    if (manifest.totalRows < manifest.rows) throw new Error('Invalid snapshot row counts');

    const wanted = input.fields === undefined ? manifest.fields : ['id', ...input.fields];
    if (new Set(wanted).size !== wanted.length || wanted.some((field) => !manifest.fields.includes(field)))
        throw new Error('Requested fields are not available in the selected snapshot');
    const fieldsHash = hash(JSON.stringify(wanted));
    const position = input.cursor === undefined ? 0 : decodeCursor(input.cursor);
    let offset = 0;
    if (typeof position === 'object') {
        if (
            position.index !== index ||
            position.sha256 !== manifest.sha256 ||
            position.fieldsHash !== fieldsHash ||
            position.offset > manifest.rows
        )
            throw new Error('STALE_CURSOR: regenerate or restart from the first page');
        offset = position.offset;
    }

    let seen = 0;
    let payloadSize = 0;
    const entities: Record<string, unknown>[] = [];
    const checksum = createHash('sha256');
    const stream = createReadStream(dataPath);
    stream.on('data', (chunk: Buffer | string) => checksum.update(chunk));
    const lines = createInterface({ input: stream, crlfDelay: Infinity });
    try {
        for await (const line of lines) {
            if (!line) throw new Error('Empty JSONL record in snapshot');
            if (seen >= offset && entities.length < input.limit) {
                const entity: unknown = JSON.parse(line);
                if (!entity || typeof entity !== 'object' || Array.isArray(entity))
                    throw new Error('Invalid JSONL entity record');
                const entry = entity as Record<string, unknown>;
                if (typeof entry.id !== 'string') throw new Error('Index record is missing its entity ID');
                const selected: Record<string, unknown> = {};
                for (const field of wanted) selected[field] = entry[field];
                payloadSize += Buffer.byteLength(JSON.stringify(selected));
                if (payloadSize > MAX_PAGE_BYTES)
                    throw new Error('PAGE_TOO_LARGE: reduce limit or fields to fit the agent context');
                entities.push(selected);
            }
            seen++;
        }
    } finally {
        lines.close();
        stream.destroy();
    }
    if (seen !== manifest.rows || checksum.digest('hex') !== manifest.sha256)
        throw new Error('STALE_SNAPSHOT: JSONL data no longer matches its manifest');

    const nextOffset = offset + entities.length;
    return {
        index,
        fields: wanted,
        entities,
        limit: input.limit,
        count: entities.length,
        offset,
        totalRows: manifest.rows,
        sourceTotalRows: manifest.totalRows,
        truncatedSnapshot: manifest.truncated,
        nextCursor:
            nextOffset < manifest.rows
                ? encodeCursor({
                      version: 1,
                      index,
                      sha256: manifest.sha256,
                      offset: nextOffset,
                      fieldsHash,
                  })
                : null,
        snapshotSha256: manifest.sha256,
    };
}

export async function queryEntities(raw: unknown) {
    const input = QueryEntities_Input_Schema.parse(raw);
    if (input.mode === 'generate') return generateIndexes({ indexes: input.indexes });
    return readSnapshotPage(input);
}
