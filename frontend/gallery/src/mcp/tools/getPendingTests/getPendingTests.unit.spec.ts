import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { TOOL } from '@mcp/constants';

import { getPendingTests } from './getPendingTests.tool';
import { extractPendingTestsFromSource, getZonePendingTests } from './getPendingTests.utils';

type PendingTestPayloadItem = {
    filePath: string;
    line: number;
    status: string;
    title: string;
};

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_PENDING_TESTS, () => {
            it('returns pending tests with statuses and line numbers for selected functional zone', async () => {
                const response = await getPendingTests.handler({
                    functionalZone: 'mcp',
                });
                const payload = response.structuredContent as Record<string, unknown>;
                const pendingTests = payload.pendingTests as PendingTestPayloadItem[];

                expect(payload.status).toBe('success');
                expect(payload.functionalZone).toBe('mcp');
                expect(Array.isArray(pendingTests)).toBe(true);
                expect(pendingTests.every((testCase) => testCase.filePath.toString().startsWith('src/mcp/'))).toBe(
                    true,
                );
                expect(
                    pendingTests.every((testCase) => ['todo', 'skip', 'fixme'].includes(String(testCase.status))),
                ).toBe(true);
                expect(pendingTests.every((testCase) => Number(testCase.line) >= 1)).toBe(true);
            });

            describe('utils', () => {
                it('extracts line-aware pending tests from source content', () => {
                    const itTodo = 'it' + ".todo('first pending test');";
                    const itSkip = 'it' + '.skip("second pending test");';
                    const testFixme = 'test' + '.fixme(`third pending test`);';
                    const content = [itTodo, itSkip, testFixme].join('\n');
                    const pendingTests = extractPendingTestsFromSource(
                        content,
                        '/tmp/src/mcp/sample.unit.spec.ts',
                        '/tmp',
                    );

                    expect(pendingTests).toEqual([
                        {
                            filePath: 'src/mcp/sample.unit.spec.ts',
                            line: 1,
                            status: 'todo',
                            title: 'first pending test',
                        },
                        {
                            filePath: 'src/mcp/sample.unit.spec.ts',
                            line: 2,
                            status: 'skip',
                            title: 'second pending test',
                        },
                        {
                            filePath: 'src/mcp/sample.unit.spec.ts',
                            line: 3,
                            status: 'fixme',
                            title: 'third pending test',
                        },
                    ]);
                });

                it('scans only spec files and returns deterministic pending tests order', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-pending-tests-'));
                    const zoneRoot = join(workspaceRoot, 'src/mcp/tools');

                    await mkdir(zoneRoot, { recursive: true });
                    const itSkip = 'it' + ".skip('A test');";
                    const testFixme = 'test' + ".fixme('B test');";
                    const itTodo = 'it' + ".todo('should not be scanned');";
                    await writeFile(join(zoneRoot, 'a.unit.spec.ts'), `${itSkip}\nconst value = 1;\n`, 'utf8');
                    await writeFile(join(zoneRoot, 'b.e2e.spec.tsx'), `${testFixme}\n`, 'utf8');
                    await writeFile(join(zoneRoot, 'ignored.ts'), `${itTodo}\n`, 'utf8');

                    try {
                        const result = await getZonePendingTests('mcp', workspaceRoot);

                        expect(result.specFileCount).toBe(2);
                        expect(result.pendingTests).toEqual([
                            {
                                filePath: 'src/mcp/tools/a.unit.spec.ts',
                                line: 1,
                                status: 'skip',
                                title: 'A test',
                            },
                            {
                                filePath: 'src/mcp/tools/b.e2e.spec.tsx',
                                line: 1,
                                status: 'fixme',
                                title: 'B test',
                            },
                        ]);
                    } finally {
                        await rm(workspaceRoot, { recursive: true, force: true });
                    }
                });

                it('should return empty pendingTests with correct specFileCount when zone has spec files but no todo/skip/fixme markers', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'mcp-pending-empty-'));
                    const zoneRoot = join(workspaceRoot, 'src/mcp/utils');

                    await mkdir(zoneRoot, { recursive: true });
                    await writeFile(join(zoneRoot, 'a.unit.spec.ts'), "it('ready test', () => {});\n", 'utf8');

                    try {
                        const result = await getZonePendingTests('mcp', workspaceRoot);

                        expect(result.specFileCount).toBe(1);
                        expect(result.pendingTests).toEqual([]);
                    } finally {
                        await rm(workspaceRoot, { recursive: true, force: true });
                    }
                });

                it('should treat untitled pending markers as untitled pending test in extracted payload', () => {
                    const itTodo = 'it' + '.todo();';
                    const testSkip = 'test' + '.skip(   );';
                    const testFixme = 'test' + '.fixme("");';
                    const content = [itTodo, testSkip, testFixme].join('\n');
                    const pendingTests = extractPendingTestsFromSource(
                        content,
                        '/tmp/src/mcp/sample.unit.spec.ts',
                        '/tmp',
                    );

                    expect(pendingTests.map((testCase) => testCase.title)).toEqual([
                        '(untitled pending test)',
                        '(untitled pending test)',
                        '(untitled pending test)',
                    ]);
                });

                it('should preserve deterministic order when multiple pending markers exist in one spec file', () => {
                    const testFixme = 'test' + ".fixme('third');";
                    const itSkip = 'it' + ".skip('second');";
                    const itTodo = 'it' + ".todo('first');";
                    const content = [testFixme, itSkip, itTodo].join('\n');
                    const pendingTests = extractPendingTestsFromSource(
                        content,
                        '/tmp/src/mcp/sample.unit.spec.ts',
                        '/tmp',
                    );

                    expect(pendingTests.map((testCase) => testCase.line)).toEqual([1, 2, 3]);
                    expect(pendingTests.map((testCase) => testCase.status)).toEqual(['fixme', 'skip', 'todo']);
                });
            });
        });
    });
});
