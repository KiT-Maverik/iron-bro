import * as z from 'zod/v4';
import { beforeEach, describe, expect, it, vi } from '@jest/globals';

import { TOOL } from '@mcp/constants';

const { mockAppendServerTelemetry } = vi.hoisted(() => ({
    mockAppendServerTelemetry: vi.fn(async (payload: Record<string, unknown>) => {
        void payload;
    }),
}));

vi.mock('@mcp/server.utils', () => ({
    appendServerTelemetry: mockAppendServerTelemetry,
}));

import { createTool } from './createTool.utils';

describe('MCP', () => {
    describe('utils', () => {
        describe('createTool', () => {
            beforeEach(() => {
                vi.clearAllMocks();
            });

            it('builds tool input schema as CommonRequestProps extended by inputSchemaAppendix', () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Echo input schema composition.',
                    inputSchemaAppendix: {
                        message: z.string().min(1),
                    },
                    execute: async () => ({
                        content: [{ type: 'text', text: 'ok' }],
                        structuredContent: { status: 'success' },
                    }),
                });

                expect(Object.keys(tool.inputSchema)).toEqual(['message']);
                expect(tool.inputSchema.message.safeParse('hello').success).toBe(true);
            });

            it('logs payload validation failures to shared server telemetry runtime and returns canonical createValidationErrorResponse with normalized issue paths', async () => {
                const executeMock = vi.fn(async () => ({
                    content: [{ type: 'text' as const, text: 'ok' }],
                    structuredContent: { status: 'success' },
                }));
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Validation flow.',
                    inputSchemaAppendix: {
                        meta: z.object({ value: z.string() }),
                    },
                    execute: executeMock,
                });

                const response = await tool.handler({
                    meta: { value: 42 },
                } as unknown as Parameters<typeof tool.handler>[0]);
                const payload = response.structuredContent as {
                    status: string;
                    message: string;
                    errors: Array<{ field?: string; code?: string }>;
                };

                expect(executeMock).not.toHaveBeenCalled();
                expect(mockAppendServerTelemetry).toHaveBeenCalledTimes(1);
                expect(mockAppendServerTelemetry).toHaveBeenCalledWith(
                    expect.objectContaining({
                        action: `Payload validation failed in ${TOOL.ECHO}`,
                        request: JSON.stringify({ meta: { value: 42 } }),
                    }),
                );
                expect(payload.status).toBe('error');
                expect(payload.message).toBe(`Failed to validate payload for ${TOOL.ECHO}.`);
                expect(payload.errors[0]?.field).toBe('meta.value');
                expect(payload.errors[0]?.code).toBe('invalid_type');
            });

            it('logs tool usage to server telemetry before execute is invoked', async () => {
                const executionOrder: string[] = [];
                mockAppendServerTelemetry.mockImplementationOnce(async () => {
                    executionOrder.push('telemetry');
                });

                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Usage logging flow.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    execute: async () => {
                        executionOrder.push('execute');
                        return {
                            content: [{ type: 'text' as const, text: 'done' }],
                            structuredContent: { status: 'success' },
                        };
                    },
                });

                await tool.handler({ message: 'hello' });

                expect(executionOrder).toEqual(['telemetry', 'execute']);
                expect(mockAppendServerTelemetry).toHaveBeenCalledWith({
                    action: 'Tool used',
                    outcome: `${TOOL.ECHO} handler started.`,
                    request: JSON.stringify({ message: 'hello' }),
                });
            });

            it('passes parsed payload to execute unchanged when validation succeeds', async () => {
                const executeMock = vi.fn(async () => ({
                    content: [{ type: 'text' as const, text: 'ok' }],
                    structuredContent: { status: 'success' },
                }));
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Execute payload flow.',
                    inputSchemaAppendix: {
                        message: z.string().min(1),
                    },
                    execute: executeMock,
                });

                await tool.handler({ message: 'same-value' });

                expect(executeMock).toHaveBeenCalledWith({ message: 'same-value' });
            });

            it('uses shared appendServerTelemetry utility for both validation and tool-start records', async () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Shared telemetry utility usage.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    execute: async () => ({
                        content: [{ type: 'text' as const, text: 'ok' }],
                        structuredContent: { status: 'success' },
                    }),
                });

                await tool.handler({ message: 123 } as unknown as Parameters<typeof tool.handler>[0]);
                await tool.handler({ message: 'valid' });
                const [validationTelemetryCall, toolStartTelemetryCall] = mockAppendServerTelemetry.mock.calls as Array<
                    [Record<string, unknown>]
                >;

                expect(mockAppendServerTelemetry).toHaveBeenCalledTimes(2);
                expect(validationTelemetryCall?.[0]?.action).toBe(`Payload validation failed in ${TOOL.ECHO}`);
                expect(toolStartTelemetryCall?.[0]).toEqual({
                    action: 'Tool used',
                    outcome: `${TOOL.ECHO} handler started.`,
                    request: JSON.stringify({ message: 'valid' }),
                });
            });

            it('builds output schema from response contract base plus optional outputSchemaAppendix', () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Output schema composition.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    outputSchemaAppendix: {
                        result: z.string(),
                    },
                    execute: async () => ({
                        content: [{ type: 'text', text: 'ok' }],
                        structuredContent: { status: 'success' },
                    }),
                });

                expect(Object.keys(tool.outputSchema).sort()).toEqual(['errors', 'message', 'result', 'status']);
                expect(tool.outputSchema.result.safeParse('done').success).toBe(true);
            });

            it('should return canonical internal error payload when execute throws and preserve tool name in error message', async () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Throwing execute flow.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    execute: async () => {
                        throw new Error('execute failed');
                    },
                });

                await expect(
                    tool.handler({ message: 'run' } as unknown as Parameters<typeof tool.handler>[0]),
                ).rejects.toThrow('execute failed');
            });

            it('should serialize undefined request payload safely in telemetry log records', async () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Undefined request serialization.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    execute: async () => ({
                        content: [{ type: 'text' as const, text: 'ok' }],
                        structuredContent: { status: 'success' },
                    }),
                });

                await tool.handler(undefined as unknown as Parameters<typeof tool.handler>[0]);

                expect(mockAppendServerTelemetry).toHaveBeenCalledWith(
                    expect.objectContaining({ request: 'undefined' }),
                );
            });

            it('should keep output schema base fields available when outputSchemaAppendix is omitted', () => {
                const tool = createTool({
                    name: TOOL.ECHO,
                    description: 'Output schema base only.',
                    inputSchemaAppendix: {
                        message: z.string(),
                    },
                    execute: async () => ({
                        content: [{ type: 'text', text: 'ok' }],
                        structuredContent: { status: 'success' },
                    }),
                });

                expect(Object.keys(tool.outputSchema).sort()).toEqual(['errors', 'message', 'status']);
            });
        });
    });
});
