import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { createTool, createToolResponse } from '@mcp/utils';

const inputSchemaAppendix = {
    message: z.string().optional().describe('Optional message to echo back.'),
};

export const echo = createTool({
    name: TOOL.ECHO,
    description: 'Returns the provided message back so MCP integration can be verified quickly.',
    inputSchemaAppendix,
    execute: async ({ message }) => {
        const echoedMessage = message?.trim() || 'pong';
        const timestamp = new Date().toISOString();

        return createToolResponse({
            status: 'success',
            message: `echo: ${echoedMessage} | timestamp: ${timestamp}`,
        });
    },
});
