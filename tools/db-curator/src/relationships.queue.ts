import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { digest } from './queue.js';
import { RelationshipChange_Schema, type RelationshipChange } from './relationships.schema.js';

export const RELATIONSHIPS_ROOT = resolve(fileURLToPath(new URL('../relationships/', import.meta.url)));

export interface RelationshipFile {
    name: string;
    path: string;
    sha256: string;
    change: RelationshipChange;
}

/** Each regular JSON file is exactly one relationship change. No imported/executed TS. */
export async function readRelationshipFiles(root = RELATIONSHIPS_ROOT): Promise<RelationshipFile[]> {
    let names: string[];
    try {
        const stat = await lstat(root);
        if (stat.isSymbolicLink() || !stat.isDirectory()) throw new Error('Unsafe relationships directory');
        names = (await readdir(root)).filter((name) => name !== '.gitkeep').sort();
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw error;
    }
    const files: RelationshipFile[] = [];
    for (const name of names) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*[.]json$/.test(name))
            throw new Error('Unsupported relationship config filename: ' + name);
        const path = join(root, name);
        const stat = await lstat(path);
        if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 64 * 1024)
            throw new Error('Unsafe or oversized relationship config: ' + name);
        const raw = await readFile(path, 'utf8');
        let data: unknown;
        try {
            data = JSON.parse(raw);
        } catch {
            throw new Error(name + ': invalid JSON');
        }
        const parsed = RelationshipChange_Schema.safeParse(data);
        if (!parsed.success) throw new Error(name + ': ' + parsed.error.message);
        files.push({ name, path, sha256: digest(raw), change: parsed.data as RelationshipChange });
    }
    return files;
}

export async function assertRelationshipFilesUnchanged(files: readonly RelationshipFile[]): Promise<void> {
    for (const file of files) {
        const stat = await lstat(file.path);
        if (!stat.isFile() || stat.isSymbolicLink() ||
            digest(await readFile(file.path, 'utf8')) !== file.sha256)
            throw new Error('Relationship config changed: ' + file.name);
    }
}
