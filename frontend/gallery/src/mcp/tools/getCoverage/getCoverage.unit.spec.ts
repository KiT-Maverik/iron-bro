import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, describe, expect, it, vi } from '@jest/globals';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';

const { mockAppendServerTelemetry } = vi.hoisted(() => ({
    mockAppendServerTelemetry: vi.fn(async () => undefined),
}));

vi.mock('@mcp/server.utils', () => ({
    appendServerTelemetry: mockAppendServerTelemetry,
}));

import { getCoverage } from './getCoverage.tool';
import { getCoverageForZone } from './getCoverage.utils';

const originalCwd = process.cwd();

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_COVERAGE, () => {
            let workspaceRoot = '';

            afterEach(async () => {
                process.chdir(originalCwd);
                vi.clearAllMocks();
                if (workspaceRoot) {
                    await rm(workspaceRoot, { force: true, recursive: true });
                    workspaceRoot = '';
                }
            });

            it('returns detailed uncovered lines per file and filters by functional zone and threshold', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-zone-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                const coverageFixture = {
                    'src/mcp/tools/alpha.ts': {
                        s: { '0': 1, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0, '6': 0 },
                        statementMap: {
                            '0': { start: { line: 10 } },
                            '1': { start: { line: 11 } },
                            '2': { start: { line: 15 } },
                            '3': { start: { line: 20 } },
                            '4': { start: { line: 21 } },
                            '5': { start: { line: 22 } },
                            '6': { start: { line: 23 } },
                        },
                    },
                    'src/mcp/utils/beta.ts': {
                        s: { '0': 1, '1': 1 },
                        statementMap: {
                            '0': { start: { line: 20 } },
                            '1': { start: { line: 21 } },
                        },
                    },
                    'src/api/endpoints/gamma.ts': {
                        s: { '0': 0 },
                        statementMap: {
                            '0': { start: { line: 30 } },
                        },
                    },
                };

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify(coverageFixture),
                    'utf8',
                );

                const coverage = await getCoverageForZone('mcp', 95);

                expect(coverage.files).toEqual([
                    {
                        coveredLines: 1,
                        filePath: 'src/mcp/tools/alpha.ts',
                        lineCoverage: 14.29,
                        totalLines: 7,
                        uncoveredLines: [11, 15, '20-23'],
                    },
                ]);
            });

            it('returns explicit error when detailed JSON coverage file is missing', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-missing-'));
                process.chdir(workspaceRoot);

                const response = await getCoverage.handler({
                    functionalZone: 'mcp',
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('error');
                expect(payload.message).toContain('Run unit tests with coverage');
                expect(payload.coverageSourcePath).toBe(PERSISTENT_FILE.UNIT_COVERAGE_JSON);
                expect(payload.threshold).toBe(95);
                expect(payload.files).toEqual([]);
            });

            it('should return success with empty files list when no files are at or below the requested threshold for the selected zone', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-empty-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify({
                        'src/mcp/tools/alpha.ts': {
                            s: { '0': 1 },
                            statementMap: { '0': { start: { line: 10 } } },
                        },
                    }),
                    'utf8',
                );

                const response = await getCoverage.handler({ functionalZone: 'mcp', threshold: 0 });
                const payload = response.structuredContent as { files: unknown[]; status: string };

                expect(payload.status).toBe('success');
                expect(payload.files).toEqual([]);
            });

            it('should default threshold to 95 when request threshold is omitted in handler payload', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-default-threshold-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify({
                        'src/mcp/tools/alpha.ts': {
                            s: { '0': 0 },
                            statementMap: { '0': { start: { line: 10 } } },
                        },
                    }),
                    'utf8',
                );

                const response = await getCoverage.handler({ functionalZone: 'mcp' });
                const payload = response.structuredContent as { threshold: number };

                expect(payload.threshold).toBe(95);
            });

            it('should include uncovered line ranges and single uncovered lines in stable sorted order for mixed statement maps', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-lines-order-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify({
                        'src/mcp/tools/mixed.ts': {
                            s: { '0': 1, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
                            statementMap: {
                                '0': { start: { line: 1 } },
                                '1': { start: { line: 2 } },
                                '2': { start: { line: 5 } },
                                '3': { start: { line: 10 } },
                                '4': { start: { line: 11 } },
                                '5': { start: { line: 12 } },
                            },
                        },
                    }),
                    'utf8',
                );

                const coverage = await getCoverageForZone('mcp', 95);

                expect(coverage.files[0]?.uncoveredLines).toEqual([2, 5, 10, 11, 12]);
            });

            it('should generate coverage markdown summary from coverage-generator using the same filtered file set', async () => {
                const getCoverageForZoneMock = vi.fn(async (functionalZone) => ({
                    coverageSourcePath: PERSISTENT_FILE.UNIT_COVERAGE_JSON,
                    files: [
                        {
                            filePath: `src/${functionalZone}/one.ts`,
                            lineCoverage: 80,
                            totalLines: 10,
                            coveredLines: 8,
                            uncoveredLines: [2, 5],
                        },
                    ],
                    functionalZone,
                    threshold: 95,
                }));

                vi.doMock('@mcp/tools/getCoverage/getCoverage.utils', async (importOriginal) => {
                    const actual = await importOriginal<typeof import('@mcp/tools/getCoverage/getCoverage.utils')>();
                    return { ...actual, getCoverageForZone: getCoverageForZoneMock };
                });

                const { generateCoverageDocs } = await import('@mcp/generators/coverage/coverage.generator');
                await generateCoverageDocs();

                expect(getCoverageForZoneMock).toHaveBeenCalled();
                const generated = await readFile(join(process.cwd(), 'docs/generated/coverage/mcp.json'), 'utf8');
                expect(generated).toContain('src/mcp/one.ts');
            });

            it('should execute coverage generator direct-run failure branch when module is run as entrypoint', async () => {
                vi.resetModules();
                const previousArgv = [...process.argv];
                const modulePath = resolve(process.cwd(), 'src/mcp/generators/coverage/coverage.generator.ts');
                const coverageError = new Error('coverage generator failed');
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
                const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);

                vi.doMock('@mcp/tools/getCoverage/getCoverage.utils', async (importOriginal) => {
                    const actual = await importOriginal<typeof import('@mcp/tools/getCoverage/getCoverage.utils')>();
                    return {
                        ...actual,
                        getCoverageForZone: vi.fn(async () => {
                            throw coverageError;
                        }),
                    };
                });

                try {
                    process.argv = ['node', modulePath];
                    await import('@mcp/generators/coverage/coverage.generator');
                    await new Promise((resolvePromise) => setTimeout(resolvePromise, 0));
                } finally {
                    process.argv = previousArgv;
                }

                expect(errorSpy).toHaveBeenNthCalledWith(1, 'Failed to generate coverage docs.');
                expect(errorSpy).toHaveBeenNthCalledWith(2, coverageError);
                expect(exitSpy).toHaveBeenCalledWith(1);
            });

            it('ignores files with empty statement maps when computing zone coverage', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-empty-statements-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify({
                        'src/mcp/tools/empty.ts': {
                            s: {},
                            statementMap: {},
                        },
                    }),
                    'utf8',
                );

                const coverage = await getCoverageForZone('mcp', 95);

                expect(coverage.files).toEqual([]);
            });

            it('sorts equal line-coverage entries deterministically by file path', async () => {
                workspaceRoot = await mkdtemp(join(tmpdir(), 'get-coverage-tie-sort-'));
                process.chdir(workspaceRoot);
                await mkdir(join(workspaceRoot, 'docs/testing/unit-coverage-report'), { recursive: true });

                await writeFile(
                    join(workspaceRoot, PERSISTENT_FILE.UNIT_COVERAGE_JSON),
                    JSON.stringify({
                        'src/mcp/tools/zeta.ts': {
                            s: { '0': 1, '1': 0 },
                            statementMap: { '0': { start: { line: 1 } }, '1': { start: { line: 2 } } },
                        },
                        'src/mcp/tools/alpha.ts': {
                            s: { '0': 1, '1': 0 },
                            statementMap: { '0': { start: { line: 1 } }, '1': { start: { line: 2 } } },
                        },
                    }),
                    'utf8',
                );

                const coverage = await getCoverageForZone('mcp', 95);

                expect(coverage.files.map((file) => file.filePath)).toEqual([
                    'src/mcp/tools/alpha.ts',
                    'src/mcp/tools/zeta.ts',
                ]);
            });
        });
    });
});
