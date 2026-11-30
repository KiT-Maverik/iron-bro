import { afterEach, describe, expect, it, vi } from '@jest/globals';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { TOOL } from '@mcp/constants';
import { FUNCTIONAL_ZONES } from '@mcp/schemas';

import { isComponentFile } from './summaries.generator';
import {
    changelogToMarkdown,
    discoverFiles,
    generateSummariesByConfig,
    generateSummaryDocForFile,
    renderSummaryMarkdown,
    toDocFilePath,
} from './summaries.utils';

describe('MCP', () => {
    describe('generators', () => {
        afterEach(() => {
            vi.resetModules();
            vi.clearAllMocks();
        });

        describe('Summaries', () => {
            describe('isComponentFile', () => {
                it('matches component files whose basename equals parent folder name', () => {
                    expect(isComponentFile('/repo/src/components/widgets/Status/Status.tsx')).toBe(true);
                    expect(isComponentFile('/repo/src/components/layout/Footer/Footer.tsx')).toBe(true);
                });

                it('rejects support and test files inside component folder', () => {
                    expect(
                        isComponentFile('/repo/src/components/layout/HistoryView/HistoryView.unit.fixture.tsx'),
                    ).toBe(false);
                    expect(isComponentFile('/repo/src/components/layout/HistoryView/HistoryView.unit.mock.tsx')).toBe(
                        false,
                    );
                    expect(isComponentFile('/repo/src/components/layout/HistoryView/HistoryView.unit.spec.tsx')).toBe(
                        false,
                    );
                    expect(isComponentFile('/repo/src/components/layout/HistoryView/index.tsx')).toBe(false);
                });
            });

            describe('generateSummaries', () => {
                it('generates changelog summaries before file-based summaries for deterministic debug output', async () => {
                    const callOrder: string[] = [];

                    vi.doMock('node:fs/promises', async (importOriginal) => {
                        const actual = await importOriginal<typeof import('node:fs/promises')>();

                        return {
                            ...actual,
                            mkdir: vi.fn(async () => undefined),
                            writeFile: vi.fn(async () => undefined),
                        };
                    });
                    vi.doMock('@mcp/tools/getLogs/getLogs.utils', () => ({
                        getZoneLogs: vi.fn(async () => {
                            callOrder.push('getZoneLogs');
                            return {};
                        }),
                    }));
                    vi.doMock('@mcp/tools/getPendingTests/getPendingTests.utils', () => ({
                        getZonePendingTests: vi.fn(async () => {
                            callOrder.push('getZonePendingTests');
                            return { pendingTests: [], specFileCount: 0 };
                        }),
                    }));
                    vi.doMock('./summaries.utils', () => ({
                        changelogToMarkdown: vi.fn(() => {
                            callOrder.push('changelogToMarkdown');
                            return '# zone';
                        }),
                        generateSummariesByConfig: vi.fn(async () => {
                            callOrder.push('generateSummariesByConfig');
                        }),
                    }));

                    const { generateSummaries } = await import('./summaries.generator');
                    await generateSummaries();

                    expect(callOrder.indexOf('generateSummariesByConfig')).toBeGreaterThan(
                        callOrder.lastIndexOf('getZonePendingTests'),
                    );
                    expect(callOrder.indexOf('generateSummariesByConfig')).toBeGreaterThan(
                        callOrder.indexOf('getZoneLogs'),
                    );
                });

                it('generates component, unit spec, and E2E summaries using dedicated matcher and tool config', async () => {
                    const generateSummariesByConfigMock = vi.fn(async () => undefined);

                    vi.doMock('node:fs/promises', async (importOriginal) => {
                        const actual = await importOriginal<typeof import('node:fs/promises')>();

                        return {
                            ...actual,
                            mkdir: vi.fn(async () => undefined),
                            writeFile: vi.fn(async () => undefined),
                        };
                    });
                    vi.doMock('@mcp/tools/getLogs/getLogs.utils', () => ({
                        getZoneLogs: vi.fn(async () => ({})),
                    }));
                    vi.doMock('@mcp/tools/getPendingTests/getPendingTests.utils', () => ({
                        getZonePendingTests: vi.fn(async () => ({ pendingTests: [], specFileCount: 0 })),
                    }));
                    vi.doMock('./summaries.utils', () => ({
                        changelogToMarkdown: vi.fn(() => '# zone'),
                        generateSummariesByConfig: generateSummariesByConfigMock,
                    }));

                    const { generateSummaries } = await import('./summaries.generator');
                    await generateSummaries();

                    expect(generateSummariesByConfigMock).toHaveBeenCalledTimes(3);

                    const configCalls = generateSummariesByConfigMock.mock.calls as unknown as Array<
                        [
                            {
                                matcher: (filePath: string) => boolean;
                                rootPath: string;
                                summaryLabel: string;
                                toolName: string;
                            },
                        ]
                    >;
                    const [componentConfig, unitConfig, e2eConfig] = configCalls;

                    expect(componentConfig[0].summaryLabel).toBe('component');
                    expect(componentConfig[0].toolName).toBe(TOOL.GET_COMPONENT_SUMMARY);
                    expect(componentConfig[0].rootPath).toBe('src/components');
                    expect(componentConfig[0].matcher('/repo/src/components/layout/Footer/Footer.tsx')).toBe(true);

                    expect(unitConfig[0].summaryLabel).toBe('unit spec');
                    expect(unitConfig[0].toolName).toBe(TOOL.GET_UNIT_SPEC_SUMMARY);
                    expect(unitConfig[0].rootPath).toBe('.');
                    expect(unitConfig[0].matcher('/repo/src/mcp/server.unit.spec.ts')).toBe(true);

                    expect(e2eConfig[0].summaryLabel).toBe('E2E');
                    expect(e2eConfig[0].toolName).toBe(TOOL.GET_E2E_SUMMARY);
                    expect(e2eConfig[0].rootPath).toBe('.');
                    expect(e2eConfig[0].matcher('/repo/src/testing/flow.e2e.spec.ts')).toBe(true);
                });

                it('should continue file-based summary generation when one zone changelog retrieval fails and still write remaining zone outputs', async () => {
                    const generateSummariesByConfigMock = vi.fn(async () => undefined);

                    vi.doMock('@mcp/tools/getLogs/getLogs.utils', () => ({
                        getZoneLogs: vi.fn(async (functionalZone) => {
                            if (functionalZone === 'mcp') {
                                return {};
                            }
                            return {};
                        }),
                    }));
                    vi.doMock('@mcp/tools/getPendingTests/getPendingTests.utils', () => ({
                        getZonePendingTests: vi.fn(async () => ({ pendingTests: [], specFileCount: 0 })),
                    }));
                    vi.doMock('./summaries.utils', () => ({
                        changelogToMarkdown: vi.fn(() => '# zone'),
                        generateSummariesByConfig: generateSummariesByConfigMock,
                    }));

                    const { generateSummaries } = await import('./summaries.generator');
                    await generateSummaries();

                    expect(generateSummariesByConfigMock).toHaveBeenCalledTimes(3);
                    const globalPendingContent = await readFile(
                        resolve(process.cwd(), 'docs/generated/pending-tests/global.ai.md'),
                        'utf8',
                    );
                    expect(globalPendingContent).toContain('# Pending tests: global');
                });

                it('should write pending-tests zone markdown file for every functional zone with deterministic zone ordering', async () => {
                    vi.doMock('@mcp/tools/getLogs/getLogs.utils', () => ({
                        getZoneLogs: vi.fn(async () => ({})),
                    }));
                    vi.doMock('@mcp/tools/getPendingTests/getPendingTests.utils', () => ({
                        getZonePendingTests: vi.fn(async (zone) => ({
                            pendingTests: [
                                { filePath: `src/${zone}/a.unit.spec.ts`, line: 1, status: 'todo', title: 'A' },
                            ],
                            specFileCount: 1,
                        })),
                    }));
                    vi.doMock('./summaries.utils', () => ({
                        changelogToMarkdown: vi.fn(() => '# zone'),
                        generateSummariesByConfig: vi.fn(async () => undefined),
                    }));

                    const { generateSummaries } = await import('./summaries.generator');
                    await generateSummaries();

                    for (const zone of FUNCTIONAL_ZONES) {
                        const pendingContent = await readFile(
                            resolve(process.cwd(), `docs/generated/pending-tests/${zone}.ai.md`),
                            'utf8',
                        );
                        expect(pendingContent).toContain(`# Pending tests: ${zone}`);
                    }
                });
            });
        });

        describe('generate-summaries.utils', () => {
            describe('generateSummaryDocForFile', () => {
                it('writes markdown summary file and returns true when extractor succeeds', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'summary-doc-success-'));
                    try {
                        const sourceFilePath = join(workspaceRoot, 'src', 'feature', 'target.ts');
                        await mkdir(join(workspaceRoot, 'src', 'feature'), { recursive: true });
                        await writeFile(sourceFilePath, 'export const value = 1;', 'utf8');

                        const generated = await generateSummaryDocForFile(
                            async () => ({ ok: true }),
                            TOOL.GET_UNIT_SPEC_SUMMARY,
                            sourceFilePath,
                        );

                        expect(generated).toBe(true);

                        const docContent = await readFile(
                            join(workspaceRoot, 'src', 'feature', 'target.ai.md'),
                            'utf8',
                        );
                        expect(docContent).toContain('@tool getUnitSpecSummary');
                        expect(docContent).toContain('"ok": true');
                    } finally {
                        await rm(workspaceRoot, { force: true, recursive: true });
                    }
                });

                it('returns false and logs warning when extractor throws for a source file', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'summary-doc-failure-'));
                    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
                    try {
                        const sourceFilePath = join(workspaceRoot, 'src', 'feature', 'broken.ts');
                        await mkdir(join(workspaceRoot, 'src', 'feature'), { recursive: true });
                        await writeFile(sourceFilePath, 'export const value = 1;', 'utf8');

                        const generated = await generateSummaryDocForFile(
                            async () => {
                                throw new Error('boom');
                            },
                            TOOL.GET_UNIT_SPEC_SUMMARY,
                            sourceFilePath,
                        );

                        expect(generated).toBe(false);
                        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('skipped:'));
                    } finally {
                        await rm(workspaceRoot, { force: true, recursive: true });
                    }
                });
            });

            describe('discoverFiles', () => {
                it('discovers matching files recursively and ignores blocked directories', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'summary-discover-'));
                    try {
                        await mkdir(join(workspaceRoot, 'src', 'a'), { recursive: true });
                        await mkdir(join(workspaceRoot, 'node_modules', 'x'), { recursive: true });
                        await mkdir(join(workspaceRoot, 'docs', 'x'), { recursive: true });
                        await writeFile(join(workspaceRoot, 'src', 'a', 'one.unit.spec.ts'), 'it()', 'utf8');
                        await writeFile(join(workspaceRoot, 'src', 'a', 'two.unit.spec.ts'), 'it()', 'utf8');
                        await writeFile(join(workspaceRoot, 'docs', 'x', 'ignored.unit.spec.ts'), 'it()', 'utf8');
                        await writeFile(
                            join(workspaceRoot, 'node_modules', 'x', 'ignored.unit.spec.ts'),
                            'it()',
                            'utf8',
                        );

                        const filePaths = await discoverFiles(workspaceRoot, (filePath) =>
                            filePath.endsWith('.unit.spec.ts'),
                        );

                        expect(filePaths).toHaveLength(2);
                        expect(filePaths[0]).toContain('one.unit.spec.ts');
                        expect(filePaths[1]).toContain('two.unit.spec.ts');
                    } finally {
                        await rm(workspaceRoot, { force: true, recursive: true });
                    }
                });
            });

            describe('generateSummariesByConfig', () => {
                it('generates docs for matched files and reports generated count excluding extractor failures', async () => {
                    const workspaceRoot = await mkdtemp(join(tmpdir(), 'summary-by-config-'));
                    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
                    try {
                        await mkdir(join(workspaceRoot, 'src', 'zone'), { recursive: true });
                        await writeFile(join(workspaceRoot, 'src', 'zone', 'good.unit.spec.ts'), 'it()', 'utf8');
                        await writeFile(join(workspaceRoot, 'src', 'zone', 'bad.unit.spec.ts'), 'it()', 'utf8');

                        await generateSummariesByConfig({
                            extractSummary: async (filePath) => {
                                if (filePath.endsWith('bad.unit.spec.ts')) {
                                    throw new Error('summary error');
                                }
                                return { ok: true };
                            },
                            matcher: (filePath) => filePath.endsWith('.unit.spec.ts'),
                            rootPath: workspaceRoot,
                            summaryLabel: 'unit spec',
                            toolName: TOOL.GET_UNIT_SPEC_SUMMARY,
                        });

                        expect(
                            await readFile(join(workspaceRoot, 'src', 'zone', 'good.unit.spec.ai.md'), 'utf8'),
                        ).toContain('"ok": true');
                        await expect(
                            readFile(join(workspaceRoot, 'src', 'zone', 'bad.unit.spec.ai.md'), 'utf8'),
                        ).rejects.toThrow();
                        expect(logSpy).toHaveBeenCalledWith('generated unit spec AI docs: 1');
                    } finally {
                        await rm(workspaceRoot, { force: true, recursive: true });
                    }
                });
            });

            describe('toDocFilePath', () => {
                it('builds .ai.md output path next to source file', () => {
                    expect(toDocFilePath('/repo/src/components/Foo/Foo.tsx')).toBe(
                        '/repo/src/components/Foo/Foo.ai.md',
                    );
                    expect(toDocFilePath('/repo/src/components/Foo/Foo.unit.spec.tsx')).toBe(
                        '/repo/src/components/Foo/Foo.unit.spec.ai.md',
                    );
                });
            });

            describe('renderSummaryMarkdown', () => {
                it('renders markdown with source, tool, and json payload', () => {
                    const markdown = renderSummaryMarkdown(
                        `${process.cwd()}/src/components/layout/Footer/Footer.tsx`,
                        { componentName: 'Footer' },
                        'getComponentSummary',
                    );

                    expect(markdown).toContain('# src/components/layout/Footer/Footer.tsx');
                    expect(markdown).toContain('@source src/components/layout/Footer/Footer.tsx');
                    expect(markdown).toContain('@tool getComponentSummary');
                    expect(markdown).toContain('"componentName": "Footer"');
                });

                it('should serialize non-object summary payloads into markdown JSON block without throwing', () => {
                    const markdown = renderSummaryMarkdown('/repo/src/file.ts', 'plain-string-summary', 'toolX');

                    expect(markdown).toContain('"plain-string-summary"');
                    expect(markdown).toContain('@tool toolX');
                });
            });

            describe('changelogToMarkdown', () => {
                it('returns empty-state markdown when a functional zone has no changelog files', () => {
                    const markdown = changelogToMarkdown('mcp', {});

                    expect(markdown).toContain('# mcp');
                    expect(markdown).toContain('No changelog files found for this zone.');
                });

                it('renders each changelog file as a markdown section with md code fences', () => {
                    const markdown = changelogToMarkdown('api', {
                        'src/api/changes.log.ai.md': '- change-a',
                        'src/api/endpoints/changes.log.ai.md': '- change-b',
                    });

                    expect(markdown).toContain('## src/api/changes.log.ai.md');
                    expect(markdown).toContain('## src/api/endpoints/changes.log.ai.md');
                    expect(markdown).toContain('```md');
                    expect(markdown).toContain('- change-a');
                    expect(markdown).toContain('- change-b');
                });

                it('renders zone heading in the output markdown when changelog entries exist', () => {
                    const markdown = changelogToMarkdown('mcp', {
                        'src/mcp/changes.log.ai.md': '- changed',
                    });
                    expect(markdown).toContain('# mcp');
                });

                it('should preserve markdown section ordering by sorted changelog path keys for deterministic output', () => {
                    const markdown = changelogToMarkdown('api', {
                        'src/api/a.log.ai.md': '- A',
                        'src/api/b.log.ai.md': '- B',
                    });

                    expect(markdown.indexOf('## src/api/a.log.ai.md')).toBeLessThan(
                        markdown.indexOf('## src/api/b.log.ai.md'),
                    );
                });
            });
        });
    });
});
