import { createHash } from 'node:crypto';
import { mkdir, lstat, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PoolClient } from 'pg';
import { connect } from './curator.js';
import {
    INDEX_COLUMNS,
    INDEX_TABLES,
    compactValue,
    fieldsToExport,
    parseIndexConfig,
    selectedIndexTables,
    type IndexConfig,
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

export async function readIndexConfig<T extends IndexTable>(table: T, configDir = CONFIG_DIR): Promise<IndexConfig<T>> {
    await requireRealDirectory(configDir);
    const path = join(configDir, table + '.json');
    const stat = await lstat(path);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > 16 * 1024)
        throw new Error('Unsafe index config: ' + path);
    const raw = await readFile(path, 'utf8');
    try {
        return parseIndexConfig(table, JSON.parse(raw));
    } catch (error) {
        throw new Error(path + ': ' + (error instanceof Error ? error.message : String(error)));
    }
}

export interface IndexExportSummary {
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
    const tmp = join(outputDir, '.' + table + '.' + process.pid + '.tmp');
    const output = join(outputDir, table + '.jsonl');
    const manifestPath = join(outputDir, table + '.manifest.json');
    const metadataTemp = join(outputDir, '.' + table + '.' + process.pid + '.manifest.tmp');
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
            table,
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
 * One MCP tool, configurable individually per table.
 * "all" is explicit; no private tables and no generated content in MCP reply.
 */
export async function generateIndexes(input: unknown) {
    const tables = selectedIndexTables(input);
    // Validate all configurations before connecting or writing any output.
    const configs = await Promise.all(tables.map((table) => readIndexConfig(table)));
    const { pool, client } = await connect();
    try {
        const results: IndexExportSummary[] = [];
        for (let i = 0; i < tables.length; i++) results.push(await generateIndex(client, tables[i], configs[i]));
        return { generated: results, availableTables: [...INDEX_TABLES] };
    } finally {
        client.release();
        await pool.end();
    }
}
