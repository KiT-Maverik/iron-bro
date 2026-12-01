import { describe, expect, it, vi } from '@jest/globals';
import { TOOL } from '@mcp/constants';

import { getComponentSummary } from './getComponentSummary.tool';
import { extractComponentSummaryFromSource } from './getComponentSummary.utils';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.GET_COMPONENT_SUMMARY, () => {
            it('returns component-only summary for an existing component file path', async () => {
                const response = await getComponentSummary.handler({
                    inputPath: 'src/components/layout/Footer/Footer.fe.tsx',
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.summary).toBeDefined();

                const summary = payload.summary as Record<string, unknown>;
                expect(summary.componentName).toBe('Footer');
                expect(Array.isArray(summary.api)).toBe(true);
                expect(Array.isArray(summary.deps)).toBe(true);
                expect(typeof summary.propsTypeCode === 'string' || summary.propsTypeCode === null).toBe(true);
                expect(summary.props).toBeUndefined();
                expect(summary.filePath).toBeUndefined();
                expect(summary.propsTypeName).toBeUndefined();
                expect(summary.tests).toBeUndefined();
                expect(summary.describes).toBeUndefined();
            });

            it('returns warning when component file cannot be resolved', async () => {
                const response = await getComponentSummary.handler({
                    inputPath: 'src/components/layout/Footer/this-path-does-not-exist.tsx',
                });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('warning');
                expect(payload.summary).toBeUndefined();
                expect(payload.issues).toBeDefined();
            });

            it('returns warning when inputPath is outside allowed component scope', async () => {
                const response = await getComponentSummary.handler({
                    inputPath: 'src/main.tsx',
                });
                const payload = response.structuredContent as {
                    status: string;
                    issues?: Array<{ message: string }>;
                };

                expect(payload.status).toBe('warning');
                expect(payload.issues?.[0]?.message).toContain('outside allowed scope');
            });

            it('propagates parser failures as warning with issues array', async () => {
                const spy = vi
                    .spyOn(await import('./getComponentSummary.utils'), 'extractComponentSummaryFromFile')
                    .mockRejectedValueOnce(new Error('parser exploded'));

                const response = await getComponentSummary.handler({
                    inputPath: 'src/components/layout/Footer/Footer.fe.tsx',
                });
                const payload = response.structuredContent as {
                    status: string;
                    issues?: Array<{ message: string }>;
                };

                expect(payload.status).toBe('warning');
                expect(payload.issues?.[0]?.message).toContain('parser exploded');
                spy.mockRestore();
            });

            describe('utils', () => {
                it('returns UnknownComponent with empty api/deps and null description/propsTypeCode when no component declaration is found', () => {
                    const summary = extractComponentSummaryFromSource('const value = 1;', 'NoComponent.tsx');

                    expect(summary).toEqual({
                        api: [],
                        componentDescription: null,
                        componentName: 'UnknownComponent',
                        deps: [],
                        propsTypeCode: null,
                    });
                });

                it('prefers component declaration matching file basename, then PascalCase candidate, then first available declaration', () => {
                    const source = [
                        'function FirstMatch() { return null; }',
                        'function Footer() { return null; }',
                        'function Other() { return null; }',
                    ].join('\n');

                    const exactMatch = extractComponentSummaryFromSource(source, '/tmp/Footer.tsx');
                    const feSuffixMatch = extractComponentSummaryFromSource(source, '/tmp/Footer.fe.tsx');
                    const pascalCaseMatch = extractComponentSummaryFromSource(source, '/tmp/footer.tsx');
                    const firstFallback = extractComponentSummaryFromSource(source, '/tmp/unknown-name.tsx');

                    expect(exactMatch.componentName).toBe('Footer');
                    expect(feSuffixMatch.componentName).toBe('Footer');
                    expect(pascalCaseMatch.componentName).toBe('Footer');
                    expect(firstFallback.componentName).toBe('FirstMatch');
                });

                it('extracts api import identifiers only from @iron-bro/api-hooks*, normalizes useX names, and returns unique sorted values', () => {
                    const source = [
                        "import { useGetUsers, useGetArtists } from '@iron-bro/api-hooks';",
                        "import { useGetUsers as useGetUsersAlias } from '@iron-bro/api-hooks';",
                        "import { somethingElse } from '@/api/services';",
                        'function Component() { return null; }',
                    ].join('\n');

                    const summary = extractComponentSummaryFromSource(source, '/tmp/Component.tsx');

                    expect(summary.api).toEqual(['getArtists', 'getUsers', 'getUsersAlias']);
                });

                it('reads props interface/type alias source text for the first parameter type reference and returns null when unresolved', () => {
                    const interfaceSource = [
                        'interface FooterProps { title: string; }',
                        'function Footer(props: FooterProps) { return null; }',
                    ].join('\n');
                    const typeAliasSource = [
                        'type FooterProps = { title: string; };',
                        'const Footer = (props: FooterProps) => null;',
                    ].join('\n');
                    const missingSource = 'function Footer(props: MissingProps) { return null; }';

                    const interfaceSummary = extractComponentSummaryFromSource(interfaceSource, '/tmp/Footer.tsx');
                    const typeAliasSummary = extractComponentSummaryFromSource(typeAliasSource, '/tmp/Footer.tsx');
                    const missingSummary = extractComponentSummaryFromSource(missingSource, '/tmp/Footer.tsx');

                    expect(interfaceSummary.propsTypeCode).toContain('interface FooterProps');
                    expect(typeAliasSummary.propsTypeCode).toContain('type FooterProps = { title: string; };');
                    expect(missingSummary.propsTypeCode).toBe(null);
                });

                it('should extract component description from leading JSDoc and keep null when JSDoc is absent', () => {
                    const withDocs = [
                        '/**',
                        ' * Component description line',
                        ' */',
                        'function Footer() { return null; }',
                    ].join('\n');
                    const withoutDocs = 'function Footer() { return null; }';

                    const withDocsSummary = extractComponentSummaryFromSource(withDocs, '/tmp/Footer.tsx');
                    const withoutDocsSummary = extractComponentSummaryFromSource(withoutDocs, '/tmp/Footer.tsx');

                    expect(withDocsSummary.componentDescription).toBe('Component description line');
                    expect(withoutDocsSummary.componentDescription).toBe(null);
                });

                it('should collect dependency imports from alias and relative component paths into unique sorted deps list', () => {
                    const source = [
                        "import { Header } from '@layout';",
                        "import { Footer } from '@widgets/Footer';",
                        "import { Header as HeaderAgain } from '@layout';",
                        'function Component() { return null; }',
                    ].join('\n');

                    const summary = extractComponentSummaryFromSource(source, '/tmp/Component.tsx');

                    expect(summary.deps).toEqual(['Footer', 'Header', 'HeaderAgain']);
                });

                it('should ignore type-only imports when collecting runtime deps and api usage entries', () => {
                    const source = [
                        "import type { useGetUsers } from '@iron-bro/api-hooks';",
                        "import type { Header } from '@layout';",
                        "import { useGetArtists } from '@iron-bro/api-hooks';",
                        "import { Footer } from '@widgets/Footer';",
                        'function Component() { return null; }',
                    ].join('\n');

                    const summary = extractComponentSummaryFromSource(source, '/tmp/Component.tsx');

                    expect(summary.api).toEqual(['getArtists', 'getUsers']);
                    expect(summary.deps).toEqual(['Footer', 'Header']);
                });

                it('supports namespace/default imports and ignores side-effect-only imports in api/deps extraction', () => {
                    const source = [
                        "import * as endpoints from '@iron-bro/api-hooks';",
                        "import DefaultWidget from '@widgets/Widget';",
                        "import '@layout/Theme';",
                        'function Component() { return null; }',
                    ].join('\n');

                    const summary = extractComponentSummaryFromSource(source, '/tmp/Component.tsx');

                    expect(summary.api).toEqual(['endpoints']);
                    expect(summary.deps).toEqual(['DefaultWidget']);
                });

                it('falls back to first declaration when file path is missing or has no extension', () => {
                    const source = [
                        'function FirstDeclared() { return null; }',
                        'function Footer() { return null; }',
                    ].join('\n');

                    const withoutPath = extractComponentSummaryFromSource(source);
                    const withoutExtension = extractComponentSummaryFromSource(source, '/tmp/Footer');

                    expect(withoutPath.componentName).toBe('FirstDeclared');
                    expect(withoutExtension.componentName).toBe('FirstDeclared');
                });

                it('normalizes minimal JSDoc comment tokens into componentDescription output', () => {
                    const source = ['/****/', 'function Footer() { return null; }'].join('\n');

                    const summary = extractComponentSummaryFromSource(source, '/tmp/Footer.tsx');

                    expect(summary.componentDescription).toBe('*');
                });
            });
        });
    });
});
