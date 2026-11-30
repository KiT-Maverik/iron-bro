import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { FunctionalZone_Schema } from '@mcp/schemas';
import { createTool } from '@mcp/utils';

import { getZonePendingTests } from './getPendingTests.utils';

const inputSchemaAppendix = {
    functionalZone: FunctionalZone_Schema.describe('Functional zone to scan for unit and E2E pending tests.'),
};

const PendingTestSchema = z.object({
    filePath: z.string(),
    line: z.number().int().gte(1),
    status: z.enum(['todo', 'skip', 'fixme']),
    title: z.string(),
});

export const getPendingTests = createTool({
    name: TOOL.GET_PENDING_TESTS,
    description:
        'Scans a functional zone for unit and E2E spec files and returns tests with todo/skip/fixme statuses and line numbers.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        functionalZone: FunctionalZone_Schema,
        specFileCount: z.number().int().gte(0),
        pendingTests: z.array(PendingTestSchema),
    },
    execute: async ({ functionalZone }) => {
        const { specFileCount, pendingTests } = await getZonePendingTests(functionalZone);
        const pendingCount = pendingTests.length;

        return {
            content: [
                {
                    type: 'text' as const,
                    text: `Scanned ${specFileCount} spec file(s) in ${functionalZone}. Found ${pendingCount} pending test(s).`,
                },
            ],
            structuredContent: {
                status: 'success' as const,
                message: `Found ${pendingCount} pending test(s) in ${functionalZone}.`,
                functionalZone,
                specFileCount,
                pendingTests,
            },
        };
    },
});
