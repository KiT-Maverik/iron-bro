import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { InstructionSchema } from '@mcp/schemas';
import { appendServerTelemetry, isInstructionInScope, registerInstruction } from '@mcp/server.utils';
import { createTool } from '@mcp/utils';

import { INSTRUCTION_REFERENCE } from './constants';

const inputSchemaAppendix = {
    instructionType: z
        .enum(INSTRUCTION_TYPE)
        .describe('Instruction type to fetch from configured MCP instruction handlers.'),
    force: z
        .boolean()
        .optional()
        .describe(
            'Optional override to return instruction even when already in runtime scope. Use only when the user explicitly allows override for this instruction.',
        ),
};

export const getInstruction = createTool({
    name: TOOL.GET_INSTRUCTION,
    description: 'Returns one structured instruction object from predefined policy handlers.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        instruction: InstructionSchema.optional(),
    },
    execute: async ({ force, instructionType }) => {
        if (isInstructionInScope(instructionType) && !force) {
            const message =
                `Instruction \`${instructionType}\` is already expected in the working context. ` +
                'If it is missing, report this mismatch to the user. ' +
                'If you must fetch it again, ask the user to allow override and retry with force=true.';

            await appendServerTelemetry({
                action: `Duplicate instruction request blocked (${instructionType})`,
                outcome:
                    'Returned error response and required explicit user confirmation to use force=true for re-fetch.',
            });

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: message,
                    },
                ],
                structuredContent: {
                    status: 'error' as const,
                    message,
                },
            };
        }

        const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[instructionType]);
        registerInstruction(instructionType);

        return {
            content: [
                {
                    type: 'text' as const,
                    text: `Instruction \`${instructionType}\` is ready in structuredContent.instruction.`,
                },
            ],
            structuredContent: {
                status: 'success' as const,
                message: `Got instruction \`${instructionType}\`.`,
                instruction,
            },
        };
    },
});
