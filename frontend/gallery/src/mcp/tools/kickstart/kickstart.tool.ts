import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { InstructionSchema, ResponseContract_Schema, ValidationErrorResponseSchema } from '@mcp/schemas';
import { appendServerTelemetry, registerInstruction, startNewMcpSession } from '@mcp/server.utils';
import type { Tool } from '@types';

import {
    KICKSTART_LOG_PATHS,
    KICKSTART_LOG_LINE_THRESHOLD,
    KICKSTART_LOG_WARNING_MESSAGE,
    type KickstartLogPath,
    KICKSTART_TEXT,
} from './kickstart.constants';
import { INSTRUCTION_REFERENCE } from '../getInstructions/constants';
import { countNonEmptyLinesInFile } from './kickstart.utils';

const inputSchema = z.object({});

export const kickstart = {
    name: TOOL.KICKSTART,
    description:
        'Starts MCP runtime flow by appending a kickstart telemetry event and returning the Global instruction from instruction reference.',
    inputSchema: inputSchema.shape,
    outputSchema: {
        status: ResponseContract_Schema.shape.status,
        message: ResponseContract_Schema.shape.message,
        errors: ValidationErrorResponseSchema.shape.errors.optional(),
        instruction: InstructionSchema,
    },
    handler: async (rawInput: unknown) => {
        void rawInput;
        startNewMcpSession();

        await appendServerTelemetry({
            action: 'Kickstart called',
            outcome:
                'Kickstart reset runtime instruction scope, returned Global instruction, and registered Global in instruction scope.',
        });

        const instruction = InstructionSchema.parse(INSTRUCTION_REFERENCE[INSTRUCTION_TYPE.GLOBAL]);
        registerInstruction(INSTRUCTION_TYPE.GLOBAL);

        const logEntries = await Promise.all(
            KICKSTART_LOG_PATHS.map(async (path) => {
                const resolvedPath: KickstartLogPath = path;
                const entriesCount = await countNonEmptyLinesInFile(path);

                return {
                    path: resolvedPath,
                    entriesCount,
                };
            }),
        );

        const warnings = logEntries
            .filter(({ entriesCount, path }) => entriesCount > KICKSTART_LOG_LINE_THRESHOLD[path])
            .map(({ entriesCount, path }) => {
                return `${KICKSTART_LOG_WARNING_MESSAGE[path]} Current entries: ${entriesCount}.`;
            });

        const status = warnings.length > 0 ? 'warning' : 'success';
        const message =
            warnings.length > 0
                ? `${KICKSTART_TEXT.warningMessage} ${warnings.join(' ')}`
                : KICKSTART_TEXT.successMessage;

        return {
            content: [
                {
                    type: 'text' as const,
                    text: KICKSTART_TEXT.completed,
                },
            ],
            structuredContent: {
                status,
                message,
                instruction,
            },
        };
    },
} satisfies Tool;
