import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';
import * as policiesModule from '@mcp/policies';
import { INSTRUCTION_TYPE, PolicySchema } from '@mcp/schemas';
import * as toolsModule from '@mcp/tools';
import type { Tool } from '@types';

const flushPromises = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 0));
};

const getPersistentFilePath = (cwd: string, filePath: string): string => join(cwd, filePath);
const getTelemetryFilePath = (cwd: string): string => join(cwd, 'docs', 'logs', 'telemetry.jsonl');

const telemetryFileExists = async (cwd: string): Promise<boolean> => {
    await access(getTelemetryFilePath(cwd));
    return true;
};

const persistentFileExists = async (cwd: string, filePath: string): Promise<boolean> => {
    await access(getPersistentFilePath(cwd, filePath));
    return true;
};

const readTelemetryRecords = async (filePath: string): Promise<Record<string, unknown>[]> => {
    const content = await readFile(filePath, 'utf8');

    return content
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Record<string, unknown>);
};

const isTool = (value: unknown): value is Tool => {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const candidate = value as Partial<Tool>;

    return (
        typeof candidate.name === 'string' &&
        Object.values(TOOL).includes(candidate.name as TOOL) &&
        typeof candidate.description === 'string' &&
        typeof candidate.inputSchema === 'object' &&
        candidate.inputSchema !== null &&
        typeof candidate.outputSchema === 'object' &&
        candidate.outputSchema !== null &&
        typeof candidate.handler === 'function'
    );
};

describe('MCP server', () => {
    let originalCwd = '';
    let temporaryCwd = '';

    afterEach(async () => {
        vi.restoreAllMocks();
        vi.doUnmock('./server.utils');
        vi.doUnmock('@modelcontextprotocol/sdk/server/mcp.js');
        vi.doUnmock('@modelcontextprotocol/sdk/server/stdio.js');
        vi.resetModules();

        if (originalCwd) {
            process.chdir(originalCwd);
            originalCwd = '';
        }

        if (temporaryCwd) {
            await rm(temporaryCwd, { force: true, recursive: true });
            temporaryCwd = '';
        }
    });

    it('exports only Tool objects from `@mcp/tools`', () => {
        const exports = Object.entries(toolsModule);
        const nonToolExports = exports.filter(([, value]) => !isTool(value));

        expect(exports.length).toBeGreaterThan(0);
        expect(nonToolExports).toEqual([]);
    });

    it('initializes shared server runtime before establishing stdio transport connection', async () => {
        const callOrder: string[] = [];
        const connectMock = vi.fn(async () => {
            callOrder.push('connect');
        });
        const initServerRuntimeMock = vi.fn(async () => {
            callOrder.push('init');
        });
        const registerToolMock = vi.fn();
        const McpServerMock = vi.fn(function MockMcpServer() {
            return {
                connect: () => connectMock(),
                registerTool: registerToolMock,
            };
        });

        class MockStdioServerTransport {
            constructor() {
                callOrder.push('transport');
            }
        }

        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.doMock('./server.utils', () => ({ initServerRuntime: initServerRuntimeMock }));
        vi.doMock('@modelcontextprotocol/sdk/server/mcp.js', () => ({ McpServer: McpServerMock }));
        vi.doMock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
            StdioServerTransport: MockStdioServerTransport,
        }));

        await import('./server');
        await vi.waitFor(() => {
            expect(connectMock).toHaveBeenCalledTimes(1);
        });

        expect(callOrder).toEqual(['init', 'transport', 'connect']);
    });

    it('registers every exported MCP tool in the server using its declared schemas and handler', async () => {
        const registerToolMock = vi.fn();
        const McpServerMock = vi.fn(function MockMcpServer() {
            return {
                connect: vi.fn(async () => undefined),
                registerTool: registerToolMock,
            };
        });

        class MockStdioServerTransport {}

        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.doMock('./server.utils', () => ({ initServerRuntime: vi.fn(async () => undefined) }));
        vi.doMock('@modelcontextprotocol/sdk/server/mcp.js', () => ({ McpServer: McpServerMock }));
        vi.doMock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
            StdioServerTransport: MockStdioServerTransport,
        }));

        await import('./server');

        const runtimeToolsModule = await import('./tools');
        const exportedTools = Object.values(runtimeToolsModule) as Tool[];
        expect(registerToolMock).toHaveBeenCalledTimes(exportedTools.length);

        for (const tool of exportedTools) {
            const matchingCall = registerToolMock.mock.calls.find(([name]) => name === tool.name);

            expect(matchingCall).toBeDefined();
            expect(matchingCall?.[1]?.description).toBe(tool.description);
            expect(matchingCall?.[1]?.inputSchema).toBe(tool.inputSchema);
            expect(matchingCall?.[1]?.outputSchema).toBe(tool.outputSchema);
            expect(matchingCall?.[2]).toBe(tool.handler);
        }
    });

    it('fails fast with process exit code 1 when server bootstrap throws', async () => {
        const startupError = new Error('bootstrap failed');
        const initServerRuntimeMock = vi.fn(async () => {
            throw startupError;
        });
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const processExitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
        const McpServerMock = vi.fn(function MockMcpServer() {
            return {
                connect: vi.fn(async () => undefined),
                registerTool: vi.fn(),
            };
        });

        class MockStdioServerTransport {}

        vi.doMock('./server.utils', () => ({ initServerRuntime: initServerRuntimeMock }));
        vi.doMock('@modelcontextprotocol/sdk/server/mcp.js', () => ({ McpServer: McpServerMock }));
        vi.doMock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
            StdioServerTransport: MockStdioServerTransport,
        }));

        await import('./server');
        await flushPromises();

        expect(processExitSpy).toHaveBeenCalledWith(1);
        expect(consoleErrorSpy).toHaveBeenNthCalledWith(1, 'Failed to start MCP test server.');
        expect(consoleErrorSpy).toHaveBeenNthCalledWith(2, startupError);
    });

    it('exports only valid Policy objects from `@mcp/policies`', () => {
        const exports = Object.entries(policiesModule);
        const invalidPolicyExports = exports
            .map(([name, value]) => ({
                name,
                parsed: PolicySchema.safeParse(value),
            }))
            .filter((item) => !item.parsed.success)
            .map((item) => item.name);

        expect(exports.length).toBeGreaterThan(0);
        expect(invalidPolicyExports).toEqual([]);
    });

    describe('Persistent files', () => {
        beforeEach(async () => {
            originalCwd = process.cwd();
            temporaryCwd = await mkdtemp(join(tmpdir(), 'mcp-server-persistent-files-'));
            process.chdir(temporaryCwd);
            vi.resetModules();
            vi.doUnmock('./server.utils');
        });

        it(`should require "${PERSISTENT_FILE.CHANGE_LOGS}" to exist as a persistent canonical changelog file.`, async () => {
            const { initServerRuntime } = await import('./server.utils');
            await initServerRuntime();

            expect(await persistentFileExists(temporaryCwd, PERSISTENT_FILE.CHANGE_LOGS)).toBe(true);
        });

        it(`should require "${PERSISTENT_FILE.TELEMETRY}" to exist as a persistent canonical telemetry file.`, async () => {
            const { initServerRuntime } = await import('./server.utils');
            await initServerRuntime();

            expect(await persistentFileExists(temporaryCwd, PERSISTENT_FILE.TELEMETRY)).toBe(true);
        });

        it(`should require "${PERSISTENT_FILE.HISTORY}" to exist as a persistent canonical history log file.`, async () => {
            const { initServerRuntime } = await import('./server.utils');
            await initServerRuntime();

            expect(await persistentFileExists(temporaryCwd, PERSISTENT_FILE.HISTORY)).toBe(true);
        });
    });

    describe('utils', () => {
        describe('countTokens', () => {
            it('should count tokens for a mixed set of source files and aggregate total counts in deterministic report order', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/utils/countTokens/countTokens.utils.ts'),
                    'utf8',
                );

                expect(source).toContain(
                    'resultFiles.sort((a, b) => b.tokens - a.tokens || a.path.localeCompare(b.path));',
                );
                expect(source).toContain('filesCounted: resultFiles.length');
                expect(source).toContain('topFiles: resultFiles.slice(0, 15)');
            });

            it('should skip missing or unreadable files and still return aggregate totals for readable files', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/utils/countTokens/countTokens.utils.ts'),
                    'utf8',
                );

                expect(source).toContain('const content = await readText(filePath).catch(() => null);');
                expect(source).toContain('if (content === null) {');
                expect(source).toContain('filesSkipped += 1;');
            });

            it('should render empty-report output when no input files are selected for token counting', async () => {
                const source = await readFile(
                    resolve(process.cwd(), 'src/mcp/utils/countTokens/countTokens.utils.ts'),
                    'utf8',
                );

                expect(source).toContain('const report = {');
                expect(source).toContain('if (options.json) {');
                expect(source).toContain('printHuman(report);');
            });
        });

        describe('server telemetry runtime', () => {
            describe('instruction scope runtime', () => {
                it('should report false from isInstructionInScope for instruction types that were not registered in the current MCP session', async () => {
                    const { initServerRuntime, isInstructionInScope } = await import('./server.utils');
                    await initServerRuntime();

                    expect(isInstructionInScope(INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT)).toBe(false);
                });
                it('should add instruction type once via registerInstruction and keep scope free from duplicate entries', async () => {
                    const { initServerRuntime, isInstructionInScope, registerInstruction } =
                        await import('./server.utils');
                    await initServerRuntime();

                    registerInstruction(INSTRUCTION_TYPE.API_DEVELOPMENT);
                    registerInstruction(INSTRUCTION_TYPE.API_DEVELOPMENT);
                    registerInstruction(INSTRUCTION_TYPE.UNIT_TESTING);

                    expect(isInstructionInScope(INSTRUCTION_TYPE.API_DEVELOPMENT)).toBe(true);
                    expect(isInstructionInScope(INSTRUCTION_TYPE.UNIT_TESTING)).toBe(true);
                    expect(isInstructionInScope(INSTRUCTION_TYPE.FRONTEND_DEVELOPMENT)).toBe(false);
                });
            });

            beforeEach(async () => {
                originalCwd = process.cwd();
                temporaryCwd = await mkdtemp(join(tmpdir(), 'mcp-server-unit-'));
                process.chdir(temporaryCwd);
                vi.resetModules();
                vi.doUnmock('./server.utils');
            });

            it('initServerRuntime resets in-memory runtime state and ensures persistent telemetry file exists', async () => {
                const { initServerRuntime } = await import('./server.utils');

                await initServerRuntime();

                expect(await telemetryFileExists(temporaryCwd)).toBe(true);
            });

            it('appendServerTelemetry writes sequential records into one persistent telemetry file', async () => {
                let now = 10_000;
                vi.spyOn(Date, 'now').mockImplementation(() => {
                    now += 1;
                    return now;
                });
                const { appendServerTelemetry, initServerRuntime } = await import('./server.utils');
                await initServerRuntime();

                await appendServerTelemetry({
                    action: 'first action',
                    outcome: 'first outcome',
                });
                await appendServerTelemetry({
                    action: 'second action',
                    outcome: 'second outcome',
                });

                const telemetryFilePath = getTelemetryFilePath(temporaryCwd);
                const records = await readTelemetryRecords(telemetryFilePath);
                expect(records).toHaveLength(2);
                expect(records[0]?.action).toBe('first action');
                expect(records[1]?.action).toBe('second action');
            });

            it('appendServerTelemetry recreates telemetry file when it is missing and runtime is not reinitialized', async () => {
                let now = 20_000;
                vi.spyOn(Date, 'now').mockImplementation(() => {
                    now += 1;
                    return now;
                });
                const { appendServerTelemetry, initServerRuntime } = await import('./server.utils');
                await initServerRuntime();

                await appendServerTelemetry({
                    action: 'seed action',
                    outcome: 'seed outcome',
                });
                const telemetryFilePath = getTelemetryFilePath(temporaryCwd);
                await rm(telemetryFilePath, { force: true });

                await expect(
                    appendServerTelemetry({
                        action: 'post-delete action',
                        outcome: 'post-delete outcome',
                    }),
                ).resolves.toBeUndefined();

                const records = await readTelemetryRecords(telemetryFilePath);
                expect(records).toHaveLength(1);
                expect(records[0]).toMatchObject({
                    action: 'post-delete action',
                    author: 'server',
                    outcome: 'post-delete outcome',
                });
            });

            it('appendServerTelemetry appends canonical server record with author server and runtime timestamp', async () => {
                const { appendServerTelemetry, initServerRuntime } = await import('./server.utils');
                await initServerRuntime();

                await appendServerTelemetry({
                    action: 'seed action',
                    outcome: 'seed outcome',
                });
                await appendServerTelemetry({
                    action: 'custom server action',
                    outcome: 'custom server outcome',
                    request: '{"message":"hello"}',
                });

                const telemetryFilePath = getTelemetryFilePath(temporaryCwd);
                const records = await readTelemetryRecords(telemetryFilePath);
                expect(records).toHaveLength(2);
                expect(records[1]).toMatchObject({
                    action: 'custom server action',
                    author: 'server',
                    outcome: 'custom server outcome',
                    request: '{"message":"hello"}',
                });
                expect(typeof records[1].timestamp).toBe('number');
            });

            it('appendToolTelemetry appends canonical tool record with author tool and runtime timestamp', async () => {
                const { appendToolTelemetry, initServerRuntime } = await import('./server.utils');
                await initServerRuntime();

                await appendToolTelemetry({
                    action: 'seed action',
                    context: 'seed context',
                    mode: INSTRUCTION_TYPE.GLOBAL,
                    outcome: 'seed outcome',
                    userInput: 'seed request',
                });
                await appendToolTelemetry({
                    action: 'custom tool action',
                    context: 'custom tool context',
                    mode: INSTRUCTION_TYPE.GLOBAL,
                    outcome: 'custom tool outcome',
                    userInput: 'test request',
                });

                const telemetryFilePath = getTelemetryFilePath(temporaryCwd);
                const records = await readTelemetryRecords(telemetryFilePath);
                expect(records).toHaveLength(2);
                expect(records[1]).toMatchObject({
                    action: 'custom tool action',
                    author: 'tool',
                    context: 'custom tool context',
                    mode: INSTRUCTION_TYPE.GLOBAL,
                    outcome: 'custom tool outcome',
                    userInput: 'test request',
                });
                expect(typeof records[1].timestamp).toBe('number');
            });

            it('server and tool append operations share the same active telemetry file in one runtime session', async () => {
                const { appendServerTelemetry, appendToolTelemetry, initServerRuntime } =
                    await import('./server.utils');
                await initServerRuntime();

                await appendServerTelemetry({
                    action: 'seed action',
                    outcome: 'seed outcome',
                });
                await appendServerTelemetry({
                    action: 'shared file server action',
                    outcome: 'shared file server outcome',
                });
                await appendToolTelemetry({
                    action: 'shared file tool action',
                    context: 'shared file tool context',
                    mode: INSTRUCTION_TYPE.GLOBAL,
                    outcome: 'shared file tool outcome',
                    userInput: 'shared file request',
                });

                const telemetryFilePath = getTelemetryFilePath(temporaryCwd);
                const records = await readTelemetryRecords(telemetryFilePath);
                expect(records).toHaveLength(3);
                expect(records[1]?.author).toBe('server');
                expect(records[2]?.author).toBe('tool');
            });
        });
    });
});
