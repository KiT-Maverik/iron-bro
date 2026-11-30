import { TOOL } from '@mcp/constants';
import { appendToolTelemetry } from '@mcp/server.utils';
import { ToolTelemetryRecordSchema } from '@mcp/schemas';
import { createTool, createToolResponse } from '@mcp/utils';

const inputSchemaAppendix = ToolTelemetryRecordSchema.omit({ timestamp: true }).shape;

export const writeTelemetry = createTool({
    name: TOOL.WRITE_TELEMETRY,
    description: 'Creates or appends a telemetry entry in the active server telemetry log using the canonical format.',
    inputSchemaAppendix,
    execute: async (telemetryRecordPayload) => {
        await appendToolTelemetry(telemetryRecordPayload);

        return createToolResponse({
            status: 'success',
            message: 'Written to active server telemetry log.',
        });
    },
});
