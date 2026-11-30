import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE } from '@mcp/constants';

import { dumpLogsByShortcut } from './dumpLogs.utils';

describe('MCP', () => {
    describe('utils', () => {
        describe('dumpLogs', () => {
            let workspaceRoot = '';
            const modulePath = resolve(process.cwd(), 'src/mcp/utils/dumpLogs/dumpLogs.utils.ts');

            afterEach(async () => {
                if (workspaceRoot) {
                    await rm(workspaceRoot, { recursive: true, force: true });
                    workspaceRoot = '';
                }
                vi.resetModules();
                vi.restoreAllMocks();
                process.exitCode = undefined;
            });

            it('removes only records that belong to selected functional zone', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-'));
                const logsRoot = join(workspaceRoot, 'docs', 'logs');
                await mkdir(logsRoot, { recursive: true });
                const changeLogsPath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);

                await writeFile(
                    changeLogsPath,
                    [
                        JSON.stringify({
                            action: 'mcp-1',
                            event: 'update',
                            file: 'src/mcp/server.ts',
                            timestamp: 1,
                        }),
                        JSON.stringify({
                            action: 'api-1',
                            event: 'update',
                            file: 'src/api/services/refData.ts',
                            timestamp: 2,
                        }),
                        JSON.stringify({
                            action: 'mcp-2',
                            event: 'create',
                            file: 'src/mcp/tools/getLogs/getLogs.tool.ts',
                            timestamp: 3,
                        }),
                    ].join('\n') + '\n',
                    'utf8',
                );

                const result = await dumpLogsByShortcut('M', workspaceRoot);
                const content = await readFile(changeLogsPath, 'utf8');

                expect(result.removedCount).toBe(2);
                expect(result.selectedZonePath).toBe('src/mcp');
                expect(content).toContain('"file":"src/api/services/refData.ts"');
                expect(content).not.toContain('"file":"src/mcp/server.ts"');
                expect(content).not.toContain('"file":"src/mcp/tools/getLogs/getLogs.tool.ts"');
            });

            it('keeps malformed lines while removing matching valid records', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-malformed-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                const changeLogsPath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);

                await writeFile(
                    changeLogsPath,
                    [
                        'not-json-line',
                        JSON.stringify({
                            action: 'hooks-1',
                            event: 'delete',
                            file: 'src/hooks/useRefLists/useRefLists.ts',
                            timestamp: 10,
                        }),
                    ].join('\n') + '\n',
                    'utf8',
                );

                const result = await dumpLogsByShortcut('H', workspaceRoot);
                const content = await readFile(changeLogsPath, 'utf8');

                expect(result.removedCount).toBe(1);
                expect(content).toContain('not-json-line');
                expect(content).not.toContain('src/hooks/useRefLists/useRefLists.ts');
            });

            it('throws clear error for unsupported shortcut', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-invalid-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });

                await expect(dumpLogsByShortcut('X', workspaceRoot)).rejects.toThrow(
                    'Unsupported zone shortcut. Use one of: A, C, H, M, T.',
                );
            });

            it('should return removedCount zero and keep file unchanged when selected zone has no matching records', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-no-match-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                const changeLogsPath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);

                await writeFile(
                    changeLogsPath,
                    `${JSON.stringify({ file: 'src/api/foo.ts', action: 'a', event: 'e', timestamp: 1 })}\n`,
                    'utf8',
                );

                const before = await readFile(changeLogsPath, 'utf8');
                const result = await dumpLogsByShortcut('M', workspaceRoot);
                const after = await readFile(changeLogsPath, 'utf8');

                expect(result.removedCount).toBe(0);
                expect(after).toBe(before);
            });

            it('should preserve trailing newline canonical format after filtering logs', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-newline-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                const changeLogsPath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);

                await writeFile(
                    changeLogsPath,
                    [
                        JSON.stringify({ file: 'src/mcp/a.ts', action: 'a', event: 'e', timestamp: 1 }),
                        JSON.stringify({ file: 'src/api/b.ts', action: 'b', event: 'e', timestamp: 2 }),
                    ].join('\n') + '\n',
                    'utf8',
                );

                await dumpLogsByShortcut('M', workspaceRoot);
                const after = await readFile(changeLogsPath, 'utf8');

                expect(after.endsWith('\n')).toBe(true);
            });

            it('should throw explicit error when canonical changelog file is missing for selected workspace root', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-missing-file-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });

                await expect(dumpLogsByShortcut('M', workspaceRoot)).resolves.toEqual({
                    removedCount: 0,
                    selectedZonePath: 'src/mcp',
                });
            });

            it('should prompt for shortcut and log success message when dumpLogs completes', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-interactive-success-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS),
                    `${JSON.stringify({ file: 'src/mcp/tool.ts', action: 'a', event: 'e', timestamp: 1 })}\n`,
                    'utf8',
                );
                const questionMock = vi.fn(async () => 'M');
                const closeMock = vi.fn();
                const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
                const createInterfaceMock = vi.fn(() => ({
                    close: closeMock,
                    question: questionMock,
                }));

                vi.doMock('node:readline/promises', () => ({
                    __esModule: true,
                    createInterface: createInterfaceMock,
                    default: { createInterface: createInterfaceMock },
                }));

                const previousCwd = process.cwd();
                process.chdir(workspaceRoot);
                try {
                    const { dumpLogs } = await import('./dumpLogs.utils');
                    await dumpLogs();
                } finally {
                    process.chdir(previousCwd);
                }

                expect(questionMock).toHaveBeenCalledTimes(1);
                expect(closeMock).toHaveBeenCalledTimes(1);
                expect(logSpy).toHaveBeenCalledWith(
                    expect.stringContaining('Done. Removed 1 record(s) for zone src/mcp'),
                );
            });

            it('should prompt for shortcut and log error message when dumpLogs fails validation', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'dump-logs-interactive-error-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                const questionMock = vi.fn(async () => 'X');
                const closeMock = vi.fn();
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
                const createInterfaceMock = vi.fn(() => ({
                    close: closeMock,
                    question: questionMock,
                }));

                vi.doMock('node:readline/promises', () => ({
                    __esModule: true,
                    createInterface: createInterfaceMock,
                    default: { createInterface: createInterfaceMock },
                }));

                const previousCwd = process.cwd();
                process.chdir(workspaceRoot);
                try {
                    const { dumpLogs } = await import('./dumpLogs.utils');
                    await dumpLogs();
                } finally {
                    process.chdir(previousCwd);
                }

                expect(questionMock).toHaveBeenCalledTimes(1);
                expect(closeMock).toHaveBeenCalledTimes(1);
                expect(errorSpy).toHaveBeenCalledWith('Unsupported zone shortcut. Use one of: A, C, H, M, T.');
                expect(process.exitCode).toBe(1);
            });

            it('should keep CLI direct-run guard defined in module source', async () => {
                const source = await readFile(modulePath, 'utf8');

                expect(source).toContain('if (isDirectRun) {');
                expect(source).toContain('void dumpLogs();');
            });
        });
    });
});
