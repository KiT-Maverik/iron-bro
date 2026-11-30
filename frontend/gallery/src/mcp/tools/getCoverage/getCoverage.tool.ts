import * as z from 'zod/v4';

import { PERSISTENT_FILE, TOOL } from '@mcp/constants';
import { FunctionalZone_Schema } from '@mcp/schemas';
import { createTool } from '@mcp/utils';

import { DEFAULT_COVERAGE_THRESHOLD, getCoverageForZone } from './getCoverage.utils';

const inputSchemaAppendix = {
    functionalZone: FunctionalZone_Schema.describe('Functional zone used to filter the detailed JSON coverage report.'),
    threshold: z
        .number()
        .gte(0)
        .lte(100)
        .optional()
        .describe(
            'Optional line coverage threshold percent. Defaults to 95 when omitted, so do not send this field unless a different threshold is needed.',
        ),
};

const CoverageCandidateSchema = z.object({
    coveredLines: z.number().int().gte(0),
    filePath: z.string(),
    lineCoverage: z.number().gte(0).lte(100),
    totalLines: z.number().int().gte(1),
    uncoveredLines: z.array(z.union([z.number().int().gte(1), z.string().regex(/^\d+-\d+$/)])),
});

export const getCoverage = createTool({
    name: TOOL.GET_COVERAGE,
    description:
        'Reads detailed JSON line coverage and returns files from one functional zone at or below the threshold.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        coverageSourcePath: z.string(),
        files: z.array(CoverageCandidateSchema),
        functionalZone: FunctionalZone_Schema,
        threshold: z.number().gte(0).lte(100),
    },
    execute: async ({ functionalZone, threshold }) => {
        const selectedThreshold = threshold ?? DEFAULT_COVERAGE_THRESHOLD;

        try {
            const coverage = await getCoverageForZone(functionalZone, selectedThreshold);

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: `Collected ${coverage.files.length} file(s) at or below ${coverage.threshold}% line coverage for zone ${functionalZone}.`,
                    },
                ],
                structuredContent: {
                    status: 'success' as const,
                    message: `Collected ${coverage.files.length} file(s) for ${functionalZone}.`,
                    ...coverage,
                },
            };
        } catch (error) {
            if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: `Coverage JSON file is missing. Run unit tests with coverage to generate ${PERSISTENT_FILE.UNIT_COVERAGE_JSON}.`,
                        },
                    ],
                    structuredContent: {
                        status: 'error' as const,
                        message: `Coverage JSON file is missing. Run unit tests with coverage to generate ${PERSISTENT_FILE.UNIT_COVERAGE_JSON}.`,
                        coverageSourcePath: PERSISTENT_FILE.UNIT_COVERAGE_JSON,
                        files: [],
                        functionalZone,
                        threshold: selectedThreshold,
                    },
                };
            }

            throw error;
        }
    },
});
