import * as z from 'zod/v4';

import { INSTRUCTION_TYPE } from './instructionType';
import { Timestamp_Schema } from './sessionId';

export const TelemetryAuthor_Schema = z.enum(['tool', 'server']).describe('Telemetry record author.');

export const TelemetryRecordBaseSchema = z.object({
    action: z.string().min(1).describe('Short action summary.'),
    author: TelemetryAuthor_Schema.describe('Telemetry record source author.'),
    outcome: z.string().min(1).describe('Short result or decision summary.'),
    request: z
        .string()
        .min(1)
        .optional()
        .describe('Optional serialized request payload snapshot captured for telemetry diagnostics.'),
    timestamp: Timestamp_Schema.describe(
        'Record creation timestamp in Unix milliseconds, generated programmatically when appending telemetry.',
    ),
});

export const ToolTelemetryRecordSchema = TelemetryRecordBaseSchema.extend({
    author: z.literal('tool').describe('Telemetry record written by a tool.'),
    context: z.string().min(1).describe('Affected area or scope.'),
    filesRead: z.array(z.string()).optional().describe('Repository-relative files read in this step.'),
    filesWritten: z.array(z.string()).optional().describe('Repository-relative files written in this step.'),
    mode: z.enum(INSTRUCTION_TYPE).describe('Selected instruction type for this telemetry event.'),
    toolUsage: z.array(z.string()).optional().describe('Tool names used in this step.'),
    userInput: z.string().min(1).describe('Short summary of current user request.'),
}).describe(
    'Tool-authored telemetry record including instruction mode, tool usage, and optional file read/write traces.',
);

export const ServerTelemetryRecordSchema = TelemetryRecordBaseSchema.extend({
    author: z.literal('server').describe('Telemetry record written by MCP server internals.'),
}).describe('Server-authored telemetry record for MCP runtime events and outcomes.');

export type TelemetryRecordBase = z.infer<typeof TelemetryRecordBaseSchema>;
export type ToolTelemetryRecord = z.infer<typeof ToolTelemetryRecordSchema>;
export type ServerTelemetryRecord = z.infer<typeof ServerTelemetryRecordSchema>;
