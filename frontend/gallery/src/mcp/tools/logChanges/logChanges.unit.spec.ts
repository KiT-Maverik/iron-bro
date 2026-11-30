import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';

import { logChanges } from './logChanges.tool';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.LOG_CHANGES, () => {
            let workspaceRoot = '';
            const originalCwd = process.cwd();

            beforeEach(async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-logChanges-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
            });

            afterEach(async () => {
                process.chdir(originalCwd);
                vi.restoreAllMocks();
                if (workspaceRoot) {
                    await rm(workspaceRoot, { recursive: true, force: true });
                }
            });

            it('accepts only create, update, and delete as change events', async () => {
                const validResponse = await logChanges.handler({
                    event: 'create',
                    file: 'src/mcp/sample.ts',
                    action: 'Created file.',
                });
                const validPayload = validResponse.structuredContent as Record<string, unknown>;

                expect(validPayload.status).toBe('success');

                const invalidResponse = await logChanges.handler({
                    event: 'rename',
                    file: 'src/mcp/sample.ts',
                    action: 'Renamed file.',
                } as unknown as Parameters<typeof logChanges.handler>[0]);
                const invalidPayload = invalidResponse.structuredContent as {
                    status: string;
                    errors?: Array<{ field?: string }>;
                };

                expect(invalidPayload.status).toBe('error');
                expect(invalidPayload.errors?.some((issue) => issue.field === 'event')).toBe(true);
            });

            it('appends canonical JSONL record to persistent changes file and returns success message', async () => {
                const fixedTimestamp = 1_783_787_900_000;
                vi.spyOn(Date, 'now').mockReturnValue(fixedTimestamp);

                const response = await logChanges.handler({
                    event: 'delete',
                    file: 'src/mcp/nested/target.ts',
                    action: 'Deleted legacy target.',
                });

                const payload = response.structuredContent as Record<string, unknown>;
                const logFilePath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);
                const content = await readFile(logFilePath, 'utf8');
                const entry = JSON.parse(content.trim()) as {
                    timestamp: number;
                    event: string;
                    file: string;
                    action: string;
                };

                expect(entry).toEqual({
                    timestamp: fixedTimestamp,
                    event: 'delete',
                    file: 'src/mcp/nested/target.ts',
                    action: 'Deleted legacy target.',
                });
                expect(payload.status).toBe('success');
                expect(payload.message).toBe('Changes logged');
            });
        });
    });
});
