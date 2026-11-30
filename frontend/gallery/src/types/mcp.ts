import type { ZodType } from 'zod/v4';

import type { TOOL } from '@mcp/constants/tools';

export type Tool = {
    name: TOOL;
    description: string;
    inputSchema: Record<string, ZodType>;
    outputSchema: Record<string, ZodType>;
    handler: (input: unknown) => Promise<{
        content: Array<{
            type: 'text';
            text: string;
        }>;
        structuredContent: Record<string, unknown>;
    }>;
};
