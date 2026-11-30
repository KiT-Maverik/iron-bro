import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';
import { PERSISTENT_FILE, TOOL } from '@mcp/constants';

import { getLogs } from './getLogs.tool';
import { getZoneLogs } from './getLogs.utils';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_LOGS, () => {
            it('returns scoped log payload for selected functional zone', async () => {
                const response = await getLogs.handler({
                    functionalZone: 'mcp',
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const logs = payload.logs as Record<string, string>;

                expect(payload.status).toBe('success');
                expect(payload.functionalZone).toBe('mcp');
                expect(typeof logs).toBe('object');
                expect(Array.isArray(Object.keys(logs))).toBe(true);
            });

            it('returns only records whose file path belongs to the requested functional zone', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-getLogs-zone-'));
                const changeLogsPath = join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS);
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                await writeFile(
                    changeLogsPath,
                    [
                        JSON.stringify({
                            action: 'mcp change',
                            event: 'update',
                            file: 'src/mcp/tools/getLogs/getLogs.utils.ts',
                            timestamp: 1,
                        }),
                        JSON.stringify({
                            action: 'api change',
                            event: 'update',
                            file: 'src/api/schemas/common.ts',
                            timestamp: 2,
                        }),
                    ].join('\n') + '\n',
                    'utf8',
                );

                try {
                    const logs = await getZoneLogs('mcp', workspaceRoot);

                    expect(Object.keys(logs)).toEqual([PERSISTENT_FILE.CHANGE_LOGS]);
                    expect(logs[PERSISTENT_FILE.CHANGE_LOGS]).toContain(
                        '"file":"src/mcp/tools/getLogs/getLogs.utils.ts"',
                    );
                    expect(logs[PERSISTENT_FILE.CHANGE_LOGS]).not.toContain('"file":"src/api/schemas/common.ts"');
                } finally {
                    await rm(workspaceRoot, { recursive: true, force: true });
                }
            });

            it('returns empty object when no records match the requested functional zone', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-getLogs-order-'));
                await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS),
                    JSON.stringify({
                        action: 'components change',
                        event: 'update',
                        file: 'src/components/pages/Sample.tsx',
                        timestamp: 3,
                    }) + '\n',
                    'utf8',
                );

                try {
                    const logs = await getZoneLogs('mcp', workspaceRoot);

                    expect(logs).toEqual({});
                } finally {
                    await rm(workspaceRoot, { recursive: true, force: true });
                }
            });

            describe('utils', () => {
                it('skips malformed and schema-invalid JSONL lines while keeping valid records', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-getLogs-recursive-'));
                    await mkdir(join(workspaceRoot, 'docs', 'logs'), { recursive: true });
                    await writeFile(
                        join(workspaceRoot, PERSISTENT_FILE.CHANGE_LOGS),
                        [
                            'not-json',
                            JSON.stringify({ invalid: true }),
                            JSON.stringify({
                                action: 'valid mcp change',
                                event: 'create',
                                file: 'src/mcp/server.ts',
                                timestamp: 4,
                            }),
                        ].join('\n') + '\n',
                        'utf8',
                    );

                    try {
                        const logs = await getZoneLogs('mcp', workspaceRoot);

                        expect(logs[PERSISTENT_FILE.CHANGE_LOGS]).toContain('"file":"src/mcp/server.ts"');
                        expect(logs[PERSISTENT_FILE.CHANGE_LOGS]).not.toContain('invalid');
                    } finally {
                        await rm(workspaceRoot, { recursive: true, force: true });
                    }
                });
            });
        });
    });
});
