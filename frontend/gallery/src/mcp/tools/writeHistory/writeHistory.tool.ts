import { appendFile } from 'node:fs/promises';
import * as z from 'zod/v4';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';
import { createTool, createToolResponse } from '@mcp/utils';

const eventTypeSchema = z.enum(['incident', 'log', 'evolution', 'feedback']);

const inputSchemaAppendix = {
    eventType: eventTypeSchema.describe('History event type.'),
    eventName: z.string().describe('Stable event name.'),
    context: z.string().min(1).describe('Short scope where the event happened.'),
    summary: z
        .string()
        .min(1)
        .describe('One-sentence description of what happened and what was corrected or requested.'),
};

export const writeHistory = createTool({
    name: TOOL.WRITE_HISTORY,
    description: 'Appends a canonical history line in standardized format.',
    inputSchemaAppendix,
    execute: async ({ eventType, eventName, context, summary }) => {
        const entry = {
            timestamp: new Date().toISOString(),
            eventType,
            eventName,
            context,
            summary,
        };

        await appendFile(PERSISTENT_FILE.HISTORY, `${JSON.stringify(entry)}\n`, 'utf8');

        return createToolResponse({
            status: 'success',
            message: 'History logged',
        });
    },
});
