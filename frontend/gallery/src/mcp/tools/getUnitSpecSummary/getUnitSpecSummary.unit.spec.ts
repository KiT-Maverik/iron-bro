import { describe, expect, it } from '@jest/globals';
import { TOOL } from '@mcp/constants';
import { getUnitSpecSummary } from '@mcp/tools';

import { GetUnitSpecSummary_FX } from './getUnitSpecSummary.unit.fixture';
import { extractUnitSpecOutlineFromSource } from './getUnitSpecSummary.utils';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_UNIT_SPEC_SUMMARY, () => {
            it('returns summary for an existing unit spec file path', async () => {
                const response = await getUnitSpecSummary.handler({
                    inputPath: GetUnitSpecSummary_FX.testData.existingSpecPath,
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

            it('returns warning when expected unit spec file cannot be resolved', async () => {
                const response = await getUnitSpecSummary.handler({
                    inputPath: GetUnitSpecSummary_FX.testData.missingSpecPath,
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('warning');
                expect(payload.summary).toBeUndefined();
                expect(payload.issues).toBeDefined();
            });

            it('rejects non-unit-spec paths with warning response', async () => {
                const response = await getUnitSpecSummary.handler({
                    inputPath: GetUnitSpecSummary_FX.testData.nonUnitSpecPath,
                } as unknown as Parameters<typeof getUnitSpecSummary.handler>[0]);
                const payload = response.structuredContent as {
                    status: string;
                    errors?: Array<{ field?: string }>;
                };

                expect(payload.status).toBe('error');
                expect(payload.errors?.some((issue) => issue.field === 'inputPath')).toBe(true);
            });

            it('returns stable tests/describes ordering from parser output', () => {
                const summary = extractUnitSpecOutlineFromSource(GetUnitSpecSummary_FX.source.stableOrdering);

                expect(summary.describeBlocks.map((block) => block.title)).toEqual(['outer']);
                expect(summary.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toEqual([
                    'first test',
                    'second test',
                ]);
                expect(
                    summary.describeBlocks[0]?.describeBlocks[0]?.testCases.map((testCase) => testCase.title),
                ).toEqual(['inner test']);
            });

            it('should return warning payload when parser returns empty outline for a readable unit spec file', async () => {
                const spy = await GetUnitSpecSummary_FX.mocks.mockParserResolveOnce({
                    describes: [],
                    tests: [],
                });

                const response = await getUnitSpecSummary.handler({
                    inputPath: GetUnitSpecSummary_FX.testData.existingSpecPath,
                });
                const payload = response.structuredContent as {
                    status: string;
                    summary?: { describes: unknown[]; tests: unknown[] };
                };

                expect(['success', 'warning']).toContain(payload.status);
                expect(payload.summary).toEqual({ describes: [], tests: [] });
                spy.mockRestore();
            });

            it('rethrows unexpected parser errors that are not missing-file errors', async () => {
                const spy = await GetUnitSpecSummary_FX.mocks.mockParserRejectOnce(
                    new Error('parser failed unexpectedly'),
                );

                await expect(
                    getUnitSpecSummary.handler({
                        inputPath: GetUnitSpecSummary_FX.testData.existingSpecPath,
                    }),
                ).rejects.toThrow('parser failed unexpectedly');

                spy.mockRestore();
            });

            it('rethrows non-Error throwables from parser path', async () => {
                const spy = await GetUnitSpecSummary_FX.mocks.mockParserRejectOnce('unexpected-string-error');

                await expect(
                    getUnitSpecSummary.handler({
                        inputPath: GetUnitSpecSummary_FX.testData.existingSpecPath,
                    }),
                ).rejects.toBe('unexpected-string-error');

                spy.mockRestore();
            });

            it('parses and returns nested describe summary payload from mocked parser output', async () => {
                const spy = await GetUnitSpecSummary_FX.mocks.mockParserResolveOnce(
                    GetUnitSpecSummary_FX.testData.nestedSummary,
                );

                const response = await getUnitSpecSummary.handler({
                    inputPath: GetUnitSpecSummary_FX.testData.existingSpecPath,
                });
                const payload = response.structuredContent as {
                    status: string;
                    summary?: typeof GetUnitSpecSummary_FX.testData.nestedSummary;
                };

                expect(payload.status).toBe('success');
                expect(payload.summary).toEqual(GetUnitSpecSummary_FX.testData.nestedSummary);
                spy.mockRestore();
            });

            describe('utils', () => {
                it('parses describe(...) blocks recursively and preserves nested describe hierarchy', () => {
                    const outline = extractUnitSpecOutlineFromSource(GetUnitSpecSummary_FX.source.recursiveDescribe);

                    expect(outline.describeBlocks[0]?.title).toBe('root');
                    expect(outline.describeBlocks[0]?.describeBlocks[0]?.title).toBe('level-1');
                    expect(outline.describeBlocks[0]?.describeBlocks[0]?.describeBlocks[0]?.title).toBe('level-2');
                    expect(outline.describeBlocks[0]?.describeBlocks[0]?.describeBlocks[0]?.testCases[0]?.title).toBe(
                        'leaf test',
                    );
                });

                it('collects test case titles from both it(...) and test(...) calls into root or current describe scope', () => {
                    const outline = extractUnitSpecOutlineFromSource(GetUnitSpecSummary_FX.source.itAndTest);

                    expect(outline.testCases.map((testCase) => testCase.title)).toEqual(['root it', 'root test']);
                    expect(outline.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toEqual([
                        'nested it',
                        'nested test',
                    ]);
                });

                it('accepts only static string and no-substitution-template titles and ignores unsupported statement/call shapes', () => {
                    const outline = extractUnitSpecOutlineFromSource(GetUnitSpecSummary_FX.source.staticTitlesOnly);

                    expect(outline.testCases.map((testCase) => testCase.title)).toEqual([
                        'static template',
                        'plain literal',
                    ]);
                    expect(outline.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toEqual([
                        'nested static',
                    ]);
                });

                it('uses TSX script kind for .tsx inputs and TS otherwise when building source file', () => {
                    const tsOutline = extractUnitSpecOutlineFromSource(
                        GetUnitSpecSummary_FX.source.tsCase,
                        'sample.unit.spec.ts',
                    );
                    const tsxOutline = extractUnitSpecOutlineFromSource(
                        GetUnitSpecSummary_FX.source.tsxCase,
                        'sample.unit.spec.tsx',
                    );

                    expect(tsOutline.testCases.map((testCase) => testCase.title)).toEqual(['ts-case']);
                    expect(tsxOutline.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toEqual([
                        'tsx-case',
                    ]);
                });

                it('should keep parsing resilient when describe callback contains unsupported statement kinds between nested blocks', () => {
                    const outline = extractUnitSpecOutlineFromSource(
                        GetUnitSpecSummary_FX.source.unsupportedStatements,
                    );

                    expect(outline.describeBlocks[0]?.title).toBe('root');
                    expect(outline.describeBlocks[0]?.describeBlocks[0]?.title).toBe('nested');
                    expect(outline.describeBlocks[0]?.describeBlocks[0]?.testCases[0]?.title).toBe('works');
                });

                it('should ignore malformed test call expressions that have missing callback arguments', () => {
                    const outline = extractUnitSpecOutlineFromSource(GetUnitSpecSummary_FX.source.malformedTestCalls);

                    expect(outline.testCases.map((testCase) => testCase.title)).toContain('valid');
                    expect(outline.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toContain(
                        'nested valid',
                    );
                });

                it('should ignore describe nodes with missing callback or expression-body callback', () => {
                    const outline = extractUnitSpecOutlineFromSource(
                        GetUnitSpecSummary_FX.source.malformedDescribeCallbacks,
                    );

                    expect(outline.describeBlocks.map((block) => block.title)).toEqual([
                        'missing callback',
                        'expression callback',
                        'valid block',
                    ]);
                    expect(outline.describeBlocks[0]?.testCases).toEqual([]);
                    expect(outline.describeBlocks[1]?.testCases).toEqual([]);
                    expect(outline.describeBlocks[2]?.testCases.map((testCase) => testCase.title)).toEqual(['parsed']);
                });

                it('should ignore calls with undefined/dynamic titles and unsupported call-chain roots', () => {
                    const outline = extractUnitSpecOutlineFromSource(
                        GetUnitSpecSummary_FX.source.unsupportedRootsAndDynamic,
                    );

                    expect(outline.testCases.map((testCase) => testCase.title)).toEqual([
                        'static template',
                        'supported chained title',
                    ]);
                    expect(outline.describeBlocks.map((block) => block.title)).toEqual(['describe via member chain']);
                    expect(outline.describeBlocks[0]?.testCases.map((testCase) => testCase.title)).toEqual(['child']);
                });
            });
        });
    });
});
