import { resolve } from 'node:path';

import { afterEach, describe, expect, it, vi } from '@jest/globals';
import { WorkspaceRoot_FX } from './workspaceRoot.unit.fixture';

describe('workspaceRoot utils', () => {
    afterEach(() => {
        WorkspaceRoot_FX.teardown.resetEnv();
        WorkspaceRoot_FX.teardown.resetModules();
    });

    it('resolves workspace root from first populated env key in priority order MCP_WORKSPACE_ROOT, REPO_ROOT, WORKSPACE_ROOT', async () => {
        process.env.MCP_WORKSPACE_ROOT = '/tmp/mcp-priority-root';
        process.env.REPO_ROOT = '/tmp/repo-priority-root';
        process.env.WORKSPACE_ROOT = '/tmp/workspace-priority-root';
        const { getWorkspaceRoot } = await WorkspaceRoot_FX.setup.importUtils();

        expect(getWorkspaceRoot()).toBe(resolve('/tmp/mcp-priority-root'));

        delete process.env.MCP_WORKSPACE_ROOT;
        expect(getWorkspaceRoot()).toBe(resolve('/tmp/repo-priority-root'));

        delete process.env.REPO_ROOT;
        expect(getWorkspaceRoot()).toBe(resolve('/tmp/workspace-priority-root'));
    });

    it('normalizes env-provided roots as absolute paths and resolves relative inputs against process.cwd', async () => {
        process.env.MCP_WORKSPACE_ROOT = 'relative/workspace';
        const { getWorkspaceRoot, resolveWorkspaceAwarePath } = await WorkspaceRoot_FX.setup.importUtils();

        const expectedRoot = resolve(process.cwd(), 'relative/workspace');
        const expectedResolvedPath = resolve(expectedRoot, 'src/mcp/server.ts');

        expect(getWorkspaceRoot()).toBe(expectedRoot);
        expect(resolveWorkspaceAwarePath('src/mcp/server.ts')).toBe(expectedResolvedPath);
    });

    it('falls back to import.meta.url-derived root and resolves relative user paths from that workspace root', async () => {
        delete process.env.MCP_WORKSPACE_ROOT;
        delete process.env.REPO_ROOT;
        delete process.env.WORKSPACE_ROOT;
        const { getWorkspaceRoot, resolveWorkspaceAwarePath } = await WorkspaceRoot_FX.setup.importUtils();

        const fallbackWorkspaceRoot = getWorkspaceRoot();
        const expectedFallbackPath = resolve(fallbackWorkspaceRoot, 'src/mcp/tools');

        expect(getWorkspaceRoot()).toBe(fallbackWorkspaceRoot);
        expect(resolveWorkspaceAwarePath('src/mcp/tools')).toBe(expectedFallbackPath);
        expect(resolveWorkspaceAwarePath('/tmp/absolute-target')).toBe(resolve('/tmp/absolute-target'));
    });

    it('should ignore empty-string env root values and continue fallback priority lookup', async () => {
        process.env.MCP_WORKSPACE_ROOT = '   ';
        process.env.REPO_ROOT = '/tmp/repo-fallback-root';
        const { getWorkspaceRoot } = await WorkspaceRoot_FX.setup.importUtils();

        expect(getWorkspaceRoot()).toBe(resolve('/tmp/repo-fallback-root'));
    });

    it('should trim whitespace around env root values before resolving absolute workspace root', async () => {
        process.env.MCP_WORKSPACE_ROOT = '   /tmp/trimmed-root   ';
        const { getWorkspaceRoot } = await WorkspaceRoot_FX.setup.importUtils();

        expect(getWorkspaceRoot()).toBe(resolve('/tmp/trimmed-root'));
    });

    it('resolves fallback root from module file URL when workspace env roots are not set', async () => {
        delete process.env.MCP_WORKSPACE_ROOT;
        delete process.env.REPO_ROOT;
        delete process.env.WORKSPACE_ROOT;

        const NativeURL = URL;
        vi.stubGlobal(
            'URL',
            class URLWithForcedFileProtocol extends NativeURL {
                constructor() {
                    super('file:///tmp/from-file-url');
                }
            },
        );

        const { getWorkspaceRoot } = await WorkspaceRoot_FX.setup.importUtils();

        expect(getWorkspaceRoot()).toBe(resolve('/tmp/from-file-url'));
    });
});
