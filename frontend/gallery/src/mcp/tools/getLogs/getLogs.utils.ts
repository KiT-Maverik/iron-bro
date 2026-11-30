import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { PERSISTENT_FILE } from '@mcp/constants';
import { ChangeLogRecord_Schema, FUNCTIONAL_ZONE, type ChangeLogRecord, type FunctionalZone } from '@mcp/schemas';

const normalizePath = (value: string): string => value.replaceAll('\\', '/');

const parseChangeLogRecords = async (workspaceRoot: string = process.cwd()): Promise<ChangeLogRecord[]> => {
    const changeLogsPath = resolve(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);
    const rawContent = await readFile(changeLogsPath, 'utf8').catch(() => '');

    return rawContent
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .flatMap((line) => {
            try {
                const parsed = ChangeLogRecord_Schema.safeParse(JSON.parse(line));
                return parsed.success ? [parsed.data] : [];
            } catch {
                return [];
            }
        });
};

export const getZoneLogs = async (
    functionalZone: FunctionalZone,
    workspaceRoot: string = process.cwd(),
): Promise<Record<string, string>> => {
    const zonePath = normalizePath(FUNCTIONAL_ZONE[functionalZone]);
    const records = await parseChangeLogRecords(workspaceRoot);
    const zonePrefix = `${zonePath}/`;
    const filteredRecords = records.filter((record) => {
        const filePath = normalizePath(record.file);
        return filePath === zonePath || filePath.startsWith(zonePrefix);
    });

    if (filteredRecords.length === 0) {
        return {};
    }

    return {
        [PERSISTENT_FILE.CHANGE_LOGS]: filteredRecords.map((record) => JSON.stringify(record)).join('\n'),
    };
};
