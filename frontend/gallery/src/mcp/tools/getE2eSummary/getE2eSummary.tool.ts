import { access } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { createTool } from '@mcp/utils';

import { type E2ESummary as E2ESummaryData, extractE2ESummaryFromFile } from './getE2eSummary.utils';

const inputSchemaAppendix = {
    inputPath: z
        .string()
        .min(1)
        .regex(/\.e2e\.spec\.tsx?$/)
        .describe('Absolute or workspace-relative path to a specific E2E spec file.'),
};

const E2ESpecIssueSchema = z.object({
    level: z.literal('warn'),
    message: z.string(),
});

type E2EDescribeSummary = E2ESummaryData['describes'][number];

const E2ETestSummarySchema = z.object({
    title: z.string(),
    steps: z.array(z.string()),
});

const E2EDescribeSummarySchema: z.ZodType<E2EDescribeSummary> = z.lazy(() =>
    z.object({
        title: z.string(),
        describes: z.array(E2EDescribeSummarySchema),
        tests: z.array(E2ETestSummarySchema),
    }),
);

const E2ESummarySchema = z.object({
    describes: z.array(E2EDescribeSummarySchema),
    tests: z.array(E2ETestSummarySchema),
});

const isMissingExpectedFileError = (error: unknown): boolean => {
    if (!(error instanceof Error)) {
        return false;
    }

    return error.message.includes('ENOENT') || error.message.includes('Path does not exist: ');
};

export const getE2ESummary = createTool({
    name: TOOL.GET_E2E_SUMMARY,
    description: 'Parses an E2E spec file and returns a standardized summary object.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        issues: z.array(E2ESpecIssueSchema).optional(),
        summary: E2ESummarySchema.optional(),
    },
    execute: async ({ inputPath }) => {
        const e2eSpecFilePath = path.resolve(process.cwd(), inputPath);

        try {
            await access(e2eSpecFilePath);
            const summary = await extractE2ESummaryFromFile(e2eSpecFilePath);

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: `E2E summary is ready for ${e2eSpecFilePath}.`,
                    },
                ],
                structuredContent: {
                    status: 'success' as const,
                    message: 'E2E summary extracted successfully.',
                    summary,
                    issues: [],
                },
            };
        } catch (error: unknown) {
            if (!isMissingExpectedFileError(error)) {
                throw error;
            }

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: 'E2E spec file not found for the provided path.',
                    },
                ],
                structuredContent: {
                    status: 'warning' as const,
                    message: 'E2E spec file not found for the provided path.',
                    issues: [{ level: 'warn' as const, message: 'E2E spec not generated. Add tests.' }],
                },
            };
        }
    },
});
