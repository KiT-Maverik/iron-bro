import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { FunctionalZone_Schema } from '@mcp/schemas';
import { createTool } from '@mcp/utils';

import { getZoneLogs } from './getLogs.utils';

const inputSchemaAppendix = {
    functionalZone: FunctionalZone_Schema.describe(
        'Functional zone to collect scoped records from persistent changes logs JSONL file.',
    ),
};

export const getLogs = createTool({
    name: TOOL.GET_LOGS,
    description: 'Returns scoped persistent change-log records for a functional zone as one path-to-content object.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        functionalZone: FunctionalZone_Schema,
        logs: z.record(z.string(), z.string()),
    },
    execute: async ({ functionalZone }) => {
        const logs = await getZoneLogs(functionalZone);
        const logCount = Object.keys(logs).length;

        return {
            content: [
                {
                    type: 'text' as const,
                    text: `Collected ${logCount} scoped log source(s) for zone ${functionalZone}.`,
                },
            ],
            structuredContent: {
                status: 'success' as const,
                message: `Collected ${logCount} scoped log source(s) for zone ${functionalZone}.`,
                functionalZone,
                logs,
            },
        };
    },
});
