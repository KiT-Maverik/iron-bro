import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';

import { writeHistory } from './writeHistory.tool';

const originalCwd = process.cwd();

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.WRITE_HISTORY, () => {
            let tempDirectory: string;

            beforeEach(async () => {
                tempDirectory = await mkdtemp(join(tmpdir(), 'writeHistory-'));
                process.chdir(tempDirectory);
                await mkdir(join(tempDirectory, 'docs', 'logs'), { recursive: true });
            });

            afterEach(async () => {
                process.chdir(originalCwd);
                vi.useRealTimers();
                await rm(tempDirectory, { recursive: true, force: true });
            });

            it('appends a canonical history JSONL record to persistent history file', async () => {
                vi.useFakeTimers();
                vi.setSystemTime(new Date('2026-07-03T20:00:00Z'));

                const response = await writeHistory.handler({
                    eventType: 'incident',
                    eventName: 'missing-history-entry',
                    context: 'mcp-tools',
                    summary: 'History event was missing and is now recorded through the dedicated MCP tool.',
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const historyFilePath = join(tempDirectory, PERSISTENT_FILE.HISTORY);
                const content = await readFile(historyFilePath, 'utf8');
                const entry = JSON.parse(content.trim()) as {
                    timestamp: string;
                    eventType: string;
                    eventName: string;
                    context: string;
                    summary: string;
                };

                expect(payload.status).toBe('success');
                expect(payload.message).toBe('History logged');
                expect(entry).toEqual({
                    timestamp: '2026-07-03T20:00:00.000Z',
                    eventType: 'incident',
                    eventName: 'missing-history-entry',
                    context: 'mcp-tools',
                    summary: 'History event was missing and is now recorded through the dedicated MCP tool.',
                });
            });

            it('allows non-kebab event names', async () => {
                const response = await writeHistory.handler({
                    eventType: 'evolution',
                    eventName: 'MissingHistoryEntry',
                    context: 'mcp-tools',
                    summary: 'Event naming is intentionally flexible.',
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
            });

            it('accepts feedback as a valid event type', async () => {
                const response = await writeHistory.handler({
                    eventType: 'feedback',
                    eventName: 'user-observation-session-rules',
                    context: 'mcp-tools',
                    summary: 'User provided operational feedback about session bootstrap behavior.',
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
            });

            it('returns validation error when event type is outside the allowed generic set', async () => {
                const response = await writeHistory.handler({
                    eventType: 'process-gap',
                    eventName: 'legacy-event-type',
                    context: 'mcp-tools',
                    summary: 'Legacy event type should be rejected by schema.',
                } as unknown as Parameters<typeof writeHistory.handler>[0]);
                const payload = response.structuredContent as {
                    status: string;
                    errors?: Array<{ field?: string }>;
                };

                expect(payload.status).toBe('error');
                expect(payload.errors?.some((issue) => issue.field === 'eventType')).toBe(true);
            });
        });
    });
});
