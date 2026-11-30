import { access } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { createTool } from '@mcp/utils';

import {
    type UnitSpecSummary as UnitSpecSummaryData,
    extractUnitSpecSummaryFromFile,
} from './getUnitSpecSummary.utils';

const inputSchemaAppendix = {
    inputPath: z
        .string()
        .min(1)
        .regex(/\.unit\.spec\.tsx?$/)
        .describe('Absolute or workspace-relative path to a specific unit spec file.'),
};

const UnitSpecIssueSchema = z.object({
    level: z.literal('warn'),
    message: z.string(),
});

type UnitSpecDescribeSummary = UnitSpecSummaryData['describes'][number];

const UnitSpecDescribeSummarySchema: z.ZodType<UnitSpecDescribeSummary> = z.lazy(() =>
    z.object({
        title: z.string(),
        describes: z.array(UnitSpecDescribeSummarySchema),
        tests: z.array(z.string()),
    }),
);

const UnitSpecSummarySchema = z.object({
    describes: z.array(UnitSpecDescribeSummarySchema),
    tests: z.array(z.string()),
});

const isMissingExpectedFileError = (error: unknown): boolean => {
    if (!(error instanceof Error)) {
        return false;
    }

    return error.message.includes('ENOENT') || error.message.includes('Path does not exist: ');
};

export const getUnitSpecSummary = createTool({
    name: TOOL.GET_UNIT_SPEC_SUMMARY,
    description: 'Parses a unit spec file and returns a standardized summary object.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        issues: z.array(UnitSpecIssueSchema).optional(),
        summary: UnitSpecSummarySchema.optional(),
    },
    execute: async ({ inputPath }) => {
        const unitSpecFilePath = path.resolve(process.cwd(), inputPath);

        try {
            await access(unitSpecFilePath);
            const summary = await extractUnitSpecSummaryFromFile(unitSpecFilePath);

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: `Unit spec summary is ready for ${unitSpecFilePath}.`,
                    },
                ],
                structuredContent: {
                    status: 'success' as const,
                    message: 'Unit spec summary extracted successfully.',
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
                        text: 'Unit spec file not found for the provided path.',
                    },
                ],
                structuredContent: {
                    status: 'warning' as const,
                    message: 'Unit spec file not found for the provided path.',
                    issues: [{ level: 'warn' as const, message: 'Unit spec not generated. Add tests.' }],
                },
            };
        }
    },
});
