import { describe, expect, it, vi } from '@jest/globals';

import { TOOL } from '@mcp/constants';

import { echo } from './echo.tool';

describe('MCP', () => {
    describe('tools', () => {
        describe(TOOL.ECHO, () => {
            it('trims provided message and defaults to "pong" when message is missing or blank', async () => {
                const trimmedResponse = await echo.handler({ message: '  hello  ' });
                const blankResponse = await echo.handler({ message: '   ' });
                const missingResponse = await echo.handler({});

                expect((trimmedResponse.structuredContent as Record<string, unknown>).message).toContain(
                    'echo: hello | timestamp:',
                );
                expect((blankResponse.structuredContent as Record<string, unknown>).message).toContain(
                    'echo: pong | timestamp:',
                );
                expect((missingResponse.structuredContent as Record<string, unknown>).message).toContain(
                    'echo: pong | timestamp:',
                );
            });

            it('returns success payload whose message follows `echo: <value> | timestamp: <ISO>` format', async () => {
                vi.useFakeTimers();
                vi.setSystemTime(new Date('2026-07-11T20:30:40.000Z'));

                const response = await echo.handler({ message: 'mcp-health' });
                const payload = response.structuredContent as Record<string, unknown>;

                expect(payload.status).toBe('success');
                expect(payload.message).toBe('echo: mcp-health | timestamp: 2026-07-11T20:30:40.000Z');
                vi.useRealTimers();
            });
        });
    });
});
