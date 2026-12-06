import { createHash } from 'node:crypto';
import { mkdir, lstat, open, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PoolClient } from 'pg';
import { connect } from './curator.js';
import {
    INDEX_COLUMNS,
    INDEX_TABLES,
    indexNameForConfig,
    parseIndexName,
    compactValue,
    fieldsToExport,
    parseIndexConfig,
    selectedIndexNames,
    type IndexConfig,
    type IndexName,
    type IndexTable,
} from './indexes.schema.js';

const PACKAGE_ROOT = fileURLToPath(new URL('../', import.meta.url));
export const CONFIG_DIR = join(PACKAGE_ROOT, 'index-configs');
export const GENERATED_DIR = join(PACKAGE_ROOT, 'generated');
const PAGE_ROWS = 250;

type QueryClient = Pick<PoolClient, 'query'>;

async function requireRealDirectory(path: string): Promise<void> {
    const stat = await lstat(path);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Unsafe directory: ' + path);
}

/**
 * Read a named profile from an allowlisted table__profile filename.
 * The name in the JSON must agree with the filename to prevent accidental reuse.
 */
export async function readIndexConfig(index: IndexName, configDir = CONFIG_DIR): Promise<IndexConfig> {
    const { table, name } = parseIndexName(index);
    await requireRealDirectory(configDir);
    const path = join(configDir, index + '.json');
    const stat = await lstat(path);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 16 * 1024)
        throw new Error('Unsafe index config: ' + path);
    const raw = await readFile(path, 'utf8');
    try {
        return parseIndexConfig(table, name, JSON.parse(raw));
    } catch (error) {
        throw new Error(path + ': ' + (error instanceof Error ? error.message : String(error)));
    }
}

/** Discover every checked-in profile; fail closed on unknown files or symlinks. */
export async function listIndexProfiles(configDir = CONFIG_DIR): Promise<IndexName[]> {
    await requireRealDirectory(configDir);
    const entries = (await readdir(configDir)).filter((filename) => filename !== '.gitkeep').sort();
    const indexes: IndexName[] = [];
    for (const filename of entries) {
        if (!filename.endsWith('.json'))
            throw new Error('Unexpected index config file: ' + filename);
        const index = parseIndexName(filename.slice(0, -'.json'.length)).index;
        const path = join(configDir, filename);
        const stat = await lstat(path);
        if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 16 * 1024)
            throw new Error('Unsafe index config: ' + filename);
        indexes.push(index);
    }
    if (indexes.length === 0) throw new Error('No index profiles configured');
    return indexes;
}

export interface IndexExportSummary {
    index: IndexName;
    table: IndexTable;
    file: string;
    manifest: string;
    rows: number;
    totalRows: number;
    truncated: boolean;
    sha256: string;
}

/**
 * Read-only, snapshot-consistent and memory-bounded export. Every identifier
 * comes exclusively from INDEX_COLUMNS, never from raw input.
 * Query output never includes private reporter or user data.
 */
export async function generateIndex<T extends IndexTable>(
    client: QueryClient,
    table: T,
    config: IndexConfig<T>,
    outputDir = GENERATED_DIR,
): Promise<IndexExportSummary> {
    await mkdir(outputDir, { recursive: true });
    await requireRealDirectory(outputDir);
    const registry = INDEX_COLUMNS[table] as Record<string, string>;
    const fields = fieldsToExport(config);
    const columnSql = fields.map((field) => '"' + registry[field] + '" AS "' + field + '"').join(', ');
    const sortColumn = registry[config.orderBy];
    const sql =
        'SELECT ' +
        columnSql +
        ' FROM "' +
        table +
        '" ORDER BY "' +
        sortColumn +
        '" ' +
        config.order.toUpperCase() +
        ' NULLS LAST' +
        (config.orderBy !== 'id' ? ', "id" ASC' : '') +
        ' LIMIT $1 OFFSET $2';
    const index = indexNameForConfig(config);
    if (config.table !== table) throw new Error('Index config does not match selected table');
    const tmp = join(outputDir, '.' + index + '.' + process.pid + '.tmp');
    const output = join(outputDir, index + '.jsonl');
    const manifestPath = join(outputDir, index + '.manifest.json');
    const metadataTemp = join(outputDir, '.' + index + '.' + process.pid + '.manifest.tmp');
    const checksum = createHash('sha256');

    let exported = 0;
    let total = 0;
    let committed = false;
    try {
        await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
        try {
            const count = await client.query<{ total: string }>('SELECT count(*)::text AS total FROM "' + table + '"');
            total = Number(count.rows[0]?.total ?? '0');
            if (!Number.isSafeInteger(total) || total < 0)
                throw new Error('Database returned an invalid table row count: ' + table);
            const max = config.maxRows === null ? total : Math.min(config.maxRows, total);
            const handle = await open(tmp, 'wx', 0o600);
            try {
                for (let offset = 0; offset < max; offset += PAGE_ROWS) {
                    const limit = Math.min(PAGE_ROWS, max - offset);
                    const page = await client.query<Record<string, unknown>>(sql, [limit, offset]);
                    if (page.rows.length !== limit)
                        throw new Error('Index export row count changed unexpectedly: ' + table);
                    const lines =
                        page.rows
                            .map((row) => {
                                const normalized: Record<string, unknown> = {};
                                for (const field of fields) {
                                    normalized[field] =
                                        field === 'id'
                                            ? row.id
                                            : compactValue(row[field], config.maxTextChars, config.maxArrayItems);
                                }
                                return JSON.stringify(normalized);
                            })
                            .join('\n') + '\n';
                    await handle.writeFile(lines);
                    checksum.update(lines);
                    exported += page.rows.length;
                }
            } finally {
                await handle.close();
            }
            await client.query('COMMIT');
            committed = true;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }

        const sha256 = checksum.digest('hex');
        const metadata = {
            version: 1,
            index,
            table,
            name: config.name,
            fields,
            orderBy: config.orderBy,
            order: config.order,
            maxRows: config.maxRows,
            maxTextChars: config.maxTextChars,
            maxArrayItems: config.maxArrayItems,
            rows: exported,
            totalRows: total,
            truncated: exported < total,
            sha256,
            generatedAt: new Date().toISOString(),
        };
        await writeFile(metadataTemp, JSON.stringify(metadata, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
        await rename(tmp, output);
        await rename(metadataTemp, manifestPath);
        return {
            index,
            table,
            file: output,
            manifest: manifestPath,
            rows: exported,
            totalRows: total,
            truncated: exported < total,
            sha256,
        };
    } finally {
        // Never leave partial generation files, even if the database or fs fails.
        if (!committed) {
            try {
                await client.query('ROLLBACK');
            } catch {
                /* best-effort rollback */
            }
        }
        await rm(tmp, { force: true });
        await rm(metadataTemp, { force: true });
    }
}

/**
 * One MCP tool for any number of named profiles. 'all' is an explicit selection
 * of all configured profiles; no private tables or row content in the MCP reply.
 */
export async function generateIndexes(input: unknown) {
    const requested = selectedIndexNames(input);
    const indexes = requested === 'all' ? await listIndexProfiles() : requested;
    // Validate every config first; only then connect to the database.
    const configs = await Promise.all(indexes.map((index) => readIndexConfig(index)));
    const { pool, client } = await connect();
    try {
        const results: IndexExportSummary[] = [];
        for (let i = 0; i < indexes.length; i++) {
            results.push(await generateIndex(client, configs[i].table, configs[i]));
        }
        return { generated: results, availableTables: [...INDEX_TABLES] };
    } finally {
        client.release();
        await pool.end();
    }
}
