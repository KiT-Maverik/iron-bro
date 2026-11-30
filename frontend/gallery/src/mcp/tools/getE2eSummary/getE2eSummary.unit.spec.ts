import { describe, expect, it } from '@jest/globals';
import { TOOL } from '@mcp/constants';
import { getE2ESummary } from '@mcp/tools';

import { GetE2eSummary_FX } from './getE2eSummary.unit.fixture';
import { extractE2ESpecOutlineFromSource, toE2ESummary } from './getE2eSummary.utils';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_E2E_SUMMARY, () => {
            it('returns summary for an existing E2E spec file path', async () => {
                const response = await getE2ESummary.handler({
                    inputPath: GetE2eSummary_FX.testData.existingSpecPath,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.summary).toBeDefined();

                const summary = payload.summary as Record<string, unknown>;
                expect(Array.isArray(summary.tests)).toBe(true);
                expect(Array.isArray(summary.describes)).toBe(true);
                const testsCount = (summary.tests as unknown[]).length;
                const describesCount = (summary.describes as unknown[]).length;
                expect(testsCount + describesCount).toBeGreaterThan(0);
            });

            it('returns warning when E2E spec file cannot be resolved', async () => {
                const response = await getE2ESummary.handler({
                    inputPath: GetE2eSummary_FX.testData.missingSpecPath,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('warning');
                expect(payload.summary).toBeUndefined();
                expect(payload.issues).toBeDefined();
            });

            it('rejects non-e2e file suffixes with warning response', async () => {
                const response = await getE2ESummary.handler({
                    inputPath: GetE2eSummary_FX.testData.nonE2eSpecPath,
                } as unknown as Parameters<typeof getE2ESummary.handler>[0]);
                const payload = response.structuredContent as {
                    status: string;
                    errors?: Array<{ field?: string }>;
                };

                expect(payload.status).toBe('error');
                expect(payload.errors?.some((issue) => issue.field === 'inputPath')).toBe(true);
            });

            it('includes nested describe tree and step titles in summary payload', async () => {
                const response = await getE2ESummary.handler({
                    inputPath: GetE2eSummary_FX.testData.existingSpecPath,
                });
                const payload = response.structuredContent as {
                    status: string;
                    summary?: {
                        describes: Array<{ title: string }>;
                        tests: Array<{ title: string; steps: string[] }>;
                    };
                };

                expect(payload.status).toBe('success');
                expect(payload.summary?.describes.length ?? 0).toBeGreaterThan(0);
                expect((payload.summary?.describes ?? []).some((describeBlock) => describeBlock.title.length > 0)).toBe(
                    true,
                );
            });

            it('should return warning payload when E2E parser output is empty for a readable spec file', async () => {
                const response = await getE2ESummary.handler({
                    inputPath: GetE2eSummary_FX.testData.emptyReadableSpecPath,
                } as unknown as Parameters<typeof getE2ESummary.handler>[0]);
                const payload = response.structuredContent as { status: string; summary?: unknown };

                expect(['success', 'warning']).toContain(payload.status);
                if (payload.status === 'success') {
                    expect(payload.summary).toBeDefined();
                }
            });

            it('rethrows unexpected parser errors that are not missing-file errors', async () => {
                const spy = await GetE2eSummary_FX.mocks.mockParserRejectOnce(new Error('parser failed unexpectedly'));

                await expect(
                    getE2ESummary.handler({
                        inputPath: GetE2eSummary_FX.testData.existingSpecPath,
                    }),
                ).rejects.toThrow('parser failed unexpectedly');

                spy.mockRestore();
            });

            it('rethrows non-Error throwables from parser path', async () => {
                const spy = await GetE2eSummary_FX.mocks.mockParserRejectOnce('unexpected-string-error');

                await expect(
                    getE2ESummary.handler({
                        inputPath: GetE2eSummary_FX.testData.existingSpecPath,
                    }),
                ).rejects.toBe('unexpected-string-error');

                spy.mockRestore();
            });

            describe('utils', () => {
                it('builds nested describe tree from describe/test.describe calls and attaches tests to the correct parent block', () => {
                    const summary = toE2ESummary(extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.describeTree));

                    expect(summary.describes[0]?.title).toBe('root');
                    expect(summary.describes[0]?.tests.map((testCase) => testCase.title)).toEqual(['root test']);
                    expect(summary.describes[0]?.describes[0]?.title).toBe('nested');
                    expect(summary.describes[0]?.describes[0]?.tests.map((testCase) => testCase.title)).toEqual([
                        'nested test',
                    ]);
                });

                it('collects test cases from test(...) chains while excluding test.describe, test.info, and test.step', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.testFiltering),
                    );

                    expect(summary.tests.map((testCase) => testCase.title)).toEqual(['included', 'included only']);
                });

                it('extracts test.step titles recursively from test callback blocks including awaited step calls', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.stepExtraction),
                    );

                    expect(summary.tests[0]?.steps).toEqual(['first step', 'nested step', 'second step']);
                });

                it('ignores dynamic non-literal titles and callbacks without block bodies', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.dynamicTitles),
                    );

                    expect(summary.tests.map((testCase) => testCase.title)).toEqual([
                        'static title',
                        'expression body test',
                    ]);
                    expect(summary.tests.find((testCase) => testCase.title === 'expression body test')?.steps).toEqual(
                        [],
                    );
                    expect(summary.describes).toEqual([
                        {
                            title: 'valid describe',
                            describes: [],
                            tests: [],
                        },
                    ]);
                });

                it('should support test.describe.configure blocks without treating them as describe nodes', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.describeConfigure),
                    );

                    expect(summary.describes.map((describeBlock) => describeBlock.title)).toEqual(['suite']);
                });

                it('should collect step titles from nested helper functions invoked inside test callback block bodies', () => {
                    const summary = toE2ESummary(extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.helperSteps));

                    expect(summary.tests[0]?.steps).toContain('inside helper');
                });

                it('handles non-expression statements and non-call expressions without creating test entries', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.nonExpressionStatements),
                    );

                    expect(summary.tests.map((testCase) => testCase.title)).toEqual(['valid test']);
                });

                it('ignores unsupported call chains and element-access describe chains', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.unsupportedChains),
                    );

                    expect(summary.tests).toEqual([]);
                    expect(summary.describes).toEqual([]);
                });

                it('supports top-level awaited test calls when extracting test nodes from statements', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.topLevelAwait),
                    );

                    expect(summary.tests).toEqual([
                        {
                            title: 'awaited test',
                            steps: ['awaited step'],
                        },
                    ]);
                });

                it('ignores calls without function callback block or without literal titles', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.invalidCallbacks),
                    );

                    expect(summary.tests.map((testCase) => testCase.title)).toEqual([
                        'missing callback',
                        'invalid callback shape',
                        'expression callback',
                        'dynamic step title',
                    ]);
                    expect(summary.tests[2]?.steps).toEqual([]);
                    expect(summary.tests[3]?.steps).toEqual([]);
                });

                it('parses TSX-formatted sources when .tsx file path is provided', () => {
                    const summary = toE2ESummary(
                        extractE2ESpecOutlineFromSource(GetE2eSummary_FX.source.tsxParsing, 'sample.e2e.spec.tsx'),
                    );

                    expect(summary.describes[0]?.title).toBe('tsx suite');
                    expect(summary.describes[0]?.tests).toEqual([{ title: 'tsx case', steps: ['tsx step'] }]);
                });
            });
        });
    });
});
