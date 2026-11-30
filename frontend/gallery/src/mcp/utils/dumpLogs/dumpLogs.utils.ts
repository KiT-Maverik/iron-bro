import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

import { PERSISTENT_FILE } from '@mcp/constants';
import type { ChangeLogRecord } from '@mcp/schemas';
import { FUNCTIONAL_ZONE } from '@mcp/schemas';

export type ZoneKey = 'A' | 'C' | 'H' | 'M' | 'T';

const ZONE_BY_SHORTCUT: Record<ZoneKey, string> = {
    A: FUNCTIONAL_ZONE.api,
    C: FUNCTIONAL_ZONE.components,
    H: FUNCTIONAL_ZONE.hooks,
    M: FUNCTIONAL_ZONE.mcp,
    T: FUNCTIONAL_ZONE.testing,
};

const normalizePath = (value: string): string => value.replaceAll('\\', '/');

const isRecordInZone = (record: ChangeLogRecord, zonePath: string): boolean => {
    const normalizedZonePath = normalizePath(zonePath);
    const normalizedFilePath = normalizePath(record.file);
    return normalizedFilePath === normalizedZonePath || normalizedFilePath.startsWith(`${normalizedZonePath}/`);
};

const readChangeLogLines = async (filePath: string): Promise<string[]> => {
    const content = await readFile(filePath, 'utf8').catch(() => '');
    return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
};

const getZonePathByShortcut = (shortcutInput: string): string | undefined => {
    const shortcut = shortcutInput.trim().toUpperCase() as ZoneKey;
    return ZONE_BY_SHORTCUT[shortcut];
};

const askZoneShortcut = async (): Promise<ZoneKey> => {
    const readline = createInterface({ input, output });
    try {
        const answer = await readline.question(
            'Enter zone shortcut to dump logs (A=api, C=components, H=hooks, M=mcp, T=testing): ',
        );
        return answer.trim().toUpperCase() as ZoneKey;
    } finally {
        readline.close();
    }
};

export const dumpLogsByShortcut = async (
    shortcutInput: string,
    workspaceRoot: string = process.cwd(),
): Promise<{ removedCount: number; selectedZonePath: string }> => {
    const selectedZonePath = getZonePathByShortcut(shortcutInput);
    if (!selectedZonePath) {
        throw new Error('Unsupported zone shortcut. Use one of: A, C, H, M, T.');
    }

    const changeLogsFilePath = resolve(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);
    const lines = await readChangeLogLines(changeLogsFilePath);
    const keptLines: string[] = [];
    let removedCount = 0;

    for (const line of lines) {
        try {
            const record = JSON.parse(line) as ChangeLogRecord;
            if (isRecordInZone(record, selectedZonePath)) {
                removedCount += 1;
                continue;
            }
            keptLines.push(line);
        } catch {
            // Preserve malformed lines to avoid accidental data loss.
            keptLines.push(line);
        }
    }

    const updatedContent = keptLines.length > 0 ? `${keptLines.join('\n')}\n` : '';
    await writeFile(changeLogsFilePath, updatedContent, 'utf8');

    return { removedCount, selectedZonePath };
};

export const dumpLogs = async (): Promise<void> => {
    const selectedShortcut = await askZoneShortcut();
    try {
        const { removedCount, selectedZonePath } = await dumpLogsByShortcut(selectedShortcut);
        console.log(
            `Done. Removed ${removedCount} record(s) for zone ${selectedZonePath} from ${PERSISTENT_FILE.CHANGE_LOGS}.`,
        );
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(message);
        process.exitCode = 1;
    }
};

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
    void dumpLogs();
}
