import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, vi } from '@jest/globals';

import { TOOL } from '@mcp/constants';

import { KICKSTART_LOG_LINE_THRESHOLD, KICKSTART_LOG_PATHS } from './kickstart.constants';
import { kickstart } from './kickstart.tool';

const { mockAppendServerTelemetry, mockRegisterInstruction, mockStartNewMcpSession, mockCountLines } = vi.hoisted(
    () => ({
        mockAppendServerTelemetry: vi.fn(async () => undefined),
        mockRegisterInstruction: vi.fn(),
        mockStartNewMcpSession: vi.fn(),
        mockCountLines: vi.fn(async () => 0),
    }),
);

vi.mock('@mcp/server.utils', () => ({
    appendServerTelemetry: mockAppendServerTelemetry,
    registerInstruction: mockRegisterInstruction,
    startNewMcpSession: mockStartNewMcpSession,
}));

vi.mock('./kickstart.utils', () => ({
    countNonEmptyLinesInFile: mockCountLines,
}));

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.KICKSTART, () => {
            describe('utils', () => {
                let workspaceRoot = '';

                it('counts only non-empty lines in a JSONL file', async () => {
                    workspaceRoot = await mkdtemp(join(tmpdir(), 'kickstart-utils-'));
                    const filePath = join(workspaceRoot, 'records.jsonl');
                    const { countNonEmptyLinesInFile } =
                        await vi.importActual<typeof import('./kickstart.utils')>('./kickstart.utils');

                    await writeFile(
                        filePath,
                        [JSON.stringify({ id: 1 }), '', '   ', JSON.stringify({ id: 2 })].join('\n'),
                        'utf8',
                    );

                    const count = await countNonEmptyLinesInFile(filePath);
                    expect(count).toBe(2);

                    await rm(workspaceRoot, { recursive: true, force: true });
                    workspaceRoot = '';
                });

                it('returns zero for a file with only blank lines', async () => {
                    workspaceRoot = await mkdtemp(join(tmpdir(), 'kickstart-utils-empty-'));
                    const filePath = join(workspaceRoot, 'blank.jsonl');
                    const { countNonEmptyLinesInFile } =
                        await vi.importActual<typeof import('./kickstart.utils')>('./kickstart.utils');

                    await writeFile(filePath, '\n\n  \n', 'utf8');

                    const count = await countNonEmptyLinesInFile(filePath);
                    expect(count).toBe(0);

                    await rm(workspaceRoot, { recursive: true, force: true });
                    workspaceRoot = '';
                });
            });

            it('resets MCP runtime instruction scope whenever kickstart opens a new session', async () => {
                mockStartNewMcpSession.mockClear();

                await kickstart.handler({});
                await kickstart.handler({});

                expect(mockStartNewMcpSession).toHaveBeenCalledTimes(2);
            });

            it('should register Global instruction type in runtime instruction scope whenever Kickstart opens a new MCP session', async () => {
                mockRegisterInstruction.mockClear();

                await kickstart.handler({});
                await kickstart.handler({});

                expect(mockRegisterInstruction).toHaveBeenCalledTimes(2);
                expect(mockRegisterInstruction).toHaveBeenNthCalledWith(1, 'Global');
                expect(mockRegisterInstruction).toHaveBeenNthCalledWith(2, 'Global');
            });

            it('appends a server telemetry kickstart event on each kickstart call', async () => {
                mockAppendServerTelemetry.mockClear();

                await kickstart.handler({});
                await kickstart.handler({});

                expect(mockAppendServerTelemetry).toHaveBeenCalledTimes(2);
            });

            it('writes canonical kickstart telemetry payload through appendServerTelemetry', async () => {
                mockAppendServerTelemetry.mockClear();

                await kickstart.handler({});

                expect(mockAppendServerTelemetry).toHaveBeenCalledWith({
                    action: 'Kickstart called',
                    outcome:
                        'Kickstart reset runtime instruction scope, returned Global instruction, and registered Global in instruction scope.',
                });
            });

            it('returns warning status with maintenance guidance when persistent log line thresholds are exceeded', async () => {
                mockCountLines.mockReset();
                for (const path of KICKSTART_LOG_PATHS) {
                    mockCountLines.mockResolvedValueOnce(KICKSTART_LOG_LINE_THRESHOLD[path] + 1);
                }

                const response = await kickstart.handler({});
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('warning');
                expect(String(payload.message)).toContain('Notify the user');
                expect(mockCountLines).toHaveBeenCalledTimes(3);
            });

            it('returns success status when all persistent logs are under threshold', async () => {
                mockCountLines.mockReset();
                for (const path of KICKSTART_LOG_PATHS) {
                    mockCountLines.mockResolvedValueOnce(KICKSTART_LOG_LINE_THRESHOLD[path]);
                }

                const response = await kickstart.handler({});
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.message).toBe('Kickstart payload is ready.');
            });

            it('returns global instruction payload', async () => {
                vi.useFakeTimers();
                vi.setSystemTime(new Date('2026-07-03T21:20:00Z'));

                const response = await kickstart.handler({});
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(instruction.name).toBe('Global');
                expect(mockRegisterInstruction).toHaveBeenCalledWith('Global');
                expect(Array.isArray(instruction.contexts)).toBe(true);
                vi.useRealTimers();
            });

            it('returns Global instruction with expected contexts and policy domains', async () => {
                const response = await kickstart.handler({});
                const payload = response.structuredContent as Record<string, unknown>;
                const instruction = payload.instruction as {
                    name: string;
                    contexts: Array<{ type?: string }>;
                    policySet: Record<string, unknown>;
                };

                expect(instruction.name).toBe('Global');
                expect(Array.isArray(instruction.contexts)).toBe(true);
                expect(instruction.contexts.map((item) => item.type)).toEqual(
                    expect.arrayContaining([
                        'Business Schema',
                        'Glossary',
                        'Philosophy Outline',
                        'Project Map',
                        'Suffix Files',
                        'Playbook',
                    ]),
                );
                expect(Object.keys(instruction.policySet)).toEqual(
                    expect.arrayContaining(['Organizational', 'Development Constitution', 'Quality Constitution']),
                );
            });
        });
    });
});
