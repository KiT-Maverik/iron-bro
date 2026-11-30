import { describe, expect, it } from '@jest/globals';
import { TOOL } from '@mcp/constants';
import { mentionTool } from './mentionTool.utils';

describe('MCP', () => {
    describe('utils', () => {
        describe('mentionTool', () => {
            it('renders tool mention in canonical format', () => {
                expect(mentionTool(TOOL.GET_INSTRUCTION)).toBe('"getInstruction" tool');
                expect(mentionTool(TOOL.WRITE_TELEMETRY)).toBe('"writeTelemetry" tool');
            });

            it('formats every TOOL enum value to canonical "<tool-name> tool" mention', () => {
                for (const tool of Object.values(TOOL)) {
                    expect(mentionTool(tool)).toBe(`"${tool}" tool`);
                }
            });

            it('renders hyphenated names for summary tools', () => {
                expect(mentionTool(TOOL.GET_E2E_SUMMARY)).toBe('"getE2eSummary" tool');
                expect(mentionTool(TOOL.GET_UNIT_SPEC_SUMMARY)).toBe('"getUnitSpecSummary" tool');
            });
        });
    });
});
