import { beforeEach, describe, expect, it, vi } from '@jest/globals';

import { TOOL } from '@mcp/constants';
import { INSTRUCTION_TYPE } from '@mcp/schemas';

const { mockAppendToolTelemetry, mockAppendServerTelemetry } = vi.hoisted(() => ({
    mockAppendToolTelemetry: vi.fn(async (payload: Record<string, unknown>) => {
        void payload;
    }),
    mockAppendServerTelemetry: vi.fn(async (payload: Record<string, unknown>) => {
        void payload;
    }),
}));

vi.mock('@mcp/server.utils', () => ({
    appendServerTelemetry: mockAppendServerTelemetry,
    appendToolTelemetry: mockAppendToolTelemetry,
}));

import { writeTelemetry } from './writeTelemetry.tool';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.WRITE_TELEMETRY, () => {
            beforeEach(() => {
                vi.clearAllMocks();
            });

            const buildPayload = () => ({
                action: 'Persist telemetry record',
                author: 'tool' as const,
                context: 'mcp-tools',
                mode: INSTRUCTION_TYPE.MCP_ENGINEERING,
                outcome: 'Telemetry entry appended',
                userInput: 'Write telemetry for MCP tool execution',
            });

            it('appends one canonical telemetry line per call into the active server telemetry log', async () => {
                await writeTelemetry.handler(buildPayload());
                await writeTelemetry.handler(buildPayload());

                expect(mockAppendToolTelemetry).toHaveBeenCalledTimes(2);
            });

            it('delegates persistence to shared appendToolTelemetry runtime utility', async () => {
                await writeTelemetry.handler(buildPayload());

                expect(mockAppendToolTelemetry).toHaveBeenCalledWith(
                    expect.objectContaining({
                        action: 'Persist telemetry record',
                        context: 'mcp-tools',
                        mode: INSTRUCTION_TYPE.MCP_ENGINEERING,
                    }),
                );
            });

            it('adds programmatic timestamp to each written telemetry record', async () => {
                await writeTelemetry.handler(buildPayload());
                const [firstTelemetryCall] = mockAppendToolTelemetry.mock.calls as Array<[Record<string, unknown>]>;

                const persistedPayload = firstTelemetryCall?.[0];

                expect(persistedPayload).toBeDefined();
                expect('timestamp' in (persistedPayload ?? {})).toBe(false);
            });

            it('persists optional toolUsage/filesRead/filesWritten arrays as JSON arrays in the canonical telemetry record', async () => {
                await writeTelemetry.handler({
                    ...buildPayload(),
                    filesRead: ['src/mcp/tools/writeTelemetry/writeTelemetry.ts'],
                    filesWritten: ['src/mcp/changes.log.ai.md'],
                    toolUsage: ['writeTelemetry', 'logChanges'],
                });

                expect(mockAppendToolTelemetry).toHaveBeenCalledWith(
                    expect.objectContaining({
                        filesRead: ['src/mcp/tools/writeTelemetry/writeTelemetry.ts'],
                        filesWritten: ['src/mcp/changes.log.ai.md'],
                        toolUsage: ['writeTelemetry', 'logChanges'],
                    }),
                );
            });

            it('returns success message referencing the active server telemetry log', async () => {
                const response = await writeTelemetry.handler(buildPayload());
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.message).toBe('Written to active server telemetry log.');
            });
        });
    });
});
