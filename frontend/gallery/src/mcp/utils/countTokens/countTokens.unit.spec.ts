import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from '@jest/globals';

describe('MCP', () => {
    describe('utils', () => {
        describe('countTokens', () => {
            afterEach(() => {
                vi.resetModules();
                vi.restoreAllMocks();
                process.exitCode = undefined;
            });

            const runDirect = async ({
                args,
                cwd,
                mockEncodingForModel,
                mockGetEncoding,
            }: {
                args: string[];
                cwd: string;
                mockEncodingForModel: ReturnType<typeof vi.fn>;
                mockGetEncoding: ReturnType<typeof vi.fn>;
            }): Promise<void> => {
                const previousArgv = [...process.argv];
                const previousCwd = process.cwd();
                try {
                    vi.doMock('tiktoken', () => ({
                        encoding_for_model: mockEncodingForModel,
                        get_encoding: mockGetEncoding,
                    }));
                    process.argv = ['node', 'countTokens.test-runner', ...args];
                    process.chdir(cwd);
                    const countTokensModule = await import('./countTokens.utils');
                    await countTokensModule.runCountTokens().catch((error) => {
                        console.error(
                            'Failed to count tokens:',
                            error instanceof Error ? error.message : String(error),
                        );
                        process.exitCode = 1;
                    });
                } finally {
                    process.argv = previousArgv;
                    process.chdir(previousCwd);
                }
            };

            const getLoggedJsonReport = <T extends object>(logSpy: ReturnType<typeof vi.spyOn>): T => {
                for (const [line] of logSpy.mock.calls) {
                    if (typeof line !== 'string') {
                        continue;
                    }

                    try {
                        const parsed = JSON.parse(line) as Partial<T>;
                        if (typeof parsed === 'object' && parsed !== null && 'tokenizer' in parsed) {
                            return parsed as T;
                        }
                    } catch {
                        // Ignore non-JSON log lines.
                    }
                }

                throw new Error('Unable to find JSON token report in console logs.');
            };

            it('should generate JSON report for valid source files while skipping binary and null-byte files', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'count-tokens-json-'));
                const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
                const encoder = {
                    encode: vi.fn((content: string) => Array.from({ length: content.length }, () => 1)),
                    free: vi.fn(),
                };
                const mockEncodingForModel = vi.fn(() => encoder);
                const mockGetEncoding = vi.fn(() => encoder);

                try {
                    await mkdir(join(workspaceRoot, 'node_modules', 'pkg'), { recursive: true });
                    await writeFile(join(workspaceRoot, 'alpha.ts'), 'const a = 1;\n', 'utf8');
                    await writeFile(join(workspaceRoot, 'beta.ts'), 'const b = 2;\n', 'utf8');
                    await writeFile(join(workspaceRoot, 'image.png'), 'not-important', 'utf8');
                    await writeFile(join(workspaceRoot, 'null-byte.txt'), 'a\u0000b', 'utf8');
                    await writeFile(
                        join(workspaceRoot, 'node_modules', 'pkg', 'skip.ts'),
                        'const ignored = true;',
                        'utf8',
                    );

                    await runDirect({
                        args: ['--json', '--path', '.'],
                        cwd: workspaceRoot,
                        mockEncodingForModel,
                        mockGetEncoding,
                    });

                    const report = getLoggedJsonReport<{
                        filesCounted: number;
                        filesSkipped: number;
                        tokenizer: string;
                        topFiles: Array<{ path: string }>;
                    }>(logSpy);
                    expect(report.filesCounted).toBe(2);
                    expect(report.filesSkipped).toBe(2);
                    expect(report.tokenizer).toBe('model:gpt-5-codex');
                    expect(report.topFiles.map((file) => file.path)).toEqual(['alpha.ts', 'beta.ts']);
                    expect(mockEncodingForModel).toHaveBeenCalledWith('gpt-5-codex');
                    expect(encoder.free).toHaveBeenCalledTimes(1);
                } finally {
                    await rm(workspaceRoot, { force: true, recursive: true });
                }
            });

            it('should prefer explicit encoding mode and print human-readable report lines', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'count-tokens-encoding-'));
                const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
                const encoder = {
                    encode: vi.fn((content: string) => Array.from({ length: content.length }, () => 1)),
                    free: vi.fn(),
                };
                const mockEncodingForModel = vi.fn(() => encoder);
                const mockGetEncoding = vi.fn(() => encoder);

                try {
                    await writeFile(join(workspaceRoot, 'single.ts'), 'const one = 1;\n', 'utf8');

                    await runDirect({
                        args: ['--path', '.', '--encoding', 'o200k_base'],
                        cwd: workspaceRoot,
                        mockEncodingForModel,
                        mockGetEncoding,
                    });

                    expect(mockGetEncoding).toHaveBeenCalledWith('o200k_base');
                    expect(mockEncodingForModel).not.toHaveBeenCalled();
                    await vi.waitFor(() => {
                        expect(
                            logSpy.mock.calls.some(([line]) =>
                                String(line).includes('Tokenizer source: encoding:o200k_base'),
                            ),
                        ).toBe(true);
                    });
                    expect(encoder.free).toHaveBeenCalledTimes(1);
                } finally {
                    await rm(workspaceRoot, { force: true, recursive: true });
                }
            });

            it('should fallback to default encoding when model lookup throws', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'count-tokens-fallback-'));
                const logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
                const encoder = {
                    encode: vi.fn((content: string) => Array.from({ length: content.length }, () => 1)),
                    free: vi.fn(),
                };
                const mockEncodingForModel = vi.fn(() => {
                    throw new Error('unsupported model');
                });
                const mockGetEncoding = vi.fn(() => encoder);

                try {
                    await writeFile(join(workspaceRoot, 'single.ts'), 'const one = 1;\n', 'utf8');

                    await runDirect({
                        args: ['--json', '--path', '.', '--model', 'unknown-model'],
                        cwd: workspaceRoot,
                        mockEncodingForModel,
                        mockGetEncoding,
                    });

                    const report = getLoggedJsonReport<{
                        tokenizer: string;
                    }>(logSpy);
                    expect(report.tokenizer).toBe('fallback:o200k_base');
                    expect(mockGetEncoding).toHaveBeenCalledWith('o200k_base');
                    expect(encoder.free).toHaveBeenCalledTimes(1);
                } finally {
                    await rm(workspaceRoot, { force: true, recursive: true });
                }
            });

            it('should report failure and set process exit code when root path cannot be read', async () => {
                const workspaceRoot = await mkdtemp(join(tmpdir(), 'count-tokens-error-'));
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
                const encoder = {
                    encode: vi.fn((content: string) => Array.from({ length: content.length }, () => 1)),
                    free: vi.fn(),
                };
                const mockEncodingForModel = vi.fn(() => encoder);
                const mockGetEncoding = vi.fn(() => encoder);

                try {
                    await runDirect({
                        args: ['--json', '--path', 'missing-path'],
                        cwd: workspaceRoot,
                        mockEncodingForModel,
                        mockGetEncoding,
                    });

                    expect(errorSpy).toHaveBeenCalledWith('Failed to count tokens:', expect.any(String));
                    expect(process.exitCode).toBe(1);
                    expect(encoder.free).toHaveBeenCalledTimes(1);
                } finally {
                    await rm(workspaceRoot, { force: true, recursive: true });
                }
            });
        });
    });
});
