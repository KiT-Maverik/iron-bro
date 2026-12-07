import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { resolve, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseChange, type Operation, PHASES, type TableName } from './schema.js';

export const PACKAGE_ROOT = fileURLToPath(new URL('../', import.meta.url));
export const PENDING_ROOT = resolve(PACKAGE_ROOT, 'pending');
export const AUDIT_ROOT = resolve(PACKAGE_ROOT, 'audit');

export interface PendingChange {
    table: TableName;
    operation: Operation;
    key: string;
    relativePath: string;
    path: string;
    digest: string;
    data: Record<string, unknown>;
}

export function digest(content: string): string {
    return createHash('sha256').update(content).digest('hex');
}

async function directoryEntries(path: string): Promise<string[]> {
    try {
        const stat = await lstat(path);
        if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Unsafe queue directory: ' + path);
        return (await readdir(path)).sort();
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw error;
    }
}

/** Read only known directories and regular JSON files. Never follow symlinks. */
export async function readPending(tables: readonly TableName[], root = PENDING_ROOT): Promise<PendingChange[]> {
    const selected = new Set(tables);
    const changes: PendingChange[] = [];
    for (const phase of PHASES)
        for (const table of phase) {
            if (!selected.has(table)) continue;
            for (const operation of ['insert', 'update'] as const) {
                const directory = join(root, table, operation);
                for (const file of await directoryEntries(directory)) {
                    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*[.]json$/.test(file))
                        throw new Error('Unexpected queue file: ' + join(table, operation, file));
                    const path = join(directory, file);
                    const stat = await lstat(path);
                    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 256 * 1024)
                        throw new Error('Unsafe or oversized queue file: ' + path);
                    const raw = await readFile(path, 'utf8');
                    const key = basename(file, '.json');
                    const relativePath = join(table, operation, file);
                    let data: Record<string, unknown>;
                    try {
                        data = parseChange(table, operation, JSON.parse(raw));
                    } catch (error) {
                        throw new Error(relativePath + ': ' + (error instanceof Error ? error.message : String(error)));
                    }
                    if (operation === 'insert' && 'slug' in data && data.slug !== key)
                        throw new Error(relativePath + ': file name must match the insert slug');
                    if (operation === 'insert' && table === 'books' && data.signalSetSlug !== key)
                        throw new Error(relativePath + ': book file name must match signalSetSlug');
                    if (
                        operation === 'update' &&
                        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) &&
                        !(table === 'signals' && /^[A-Z]{3}-[1-9][0-9]*$/.test(key))
                    )
                        throw new Error(relativePath + ': updates must use slug or signal code as file name');
                    changes.push({
                        table,
                        operation,
                        key,
                        relativePath,
                        path,
                        digest: digest(raw),
                        data,
                    });
                }
            }
        }
    return changes;
}

export async function assertFilesUnchanged(files: readonly PendingChange[]): Promise<void> {
    for (const file of files) {
        const stat = await lstat(file.path);
        if (!stat.isFile() || stat.isSymbolicLink() || digest(await readFile(file.path, 'utf8')) !== file.digest)
            throw new Error('Queue file changed while applying: ' + file.relativePath);
    }
}
