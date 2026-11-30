import { access } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';

import { TOOL } from '@mcp/constants';
import { createTool } from '@mcp/utils';

import { extractComponentSummaryFromFile } from './getComponentSummary.utils';

const inputSchemaAppendix = {
    inputPath: z
        .string()
        .min(1)
        .regex(/\.tsx$/)
        .describe('Absolute or workspace-relative path to a specific component file.'),
};

const ComponentIssueSchema = z.object({
    level: z.literal('warn'),
    message: z.string(),
});

const ComponentSummarySchema = z.object({
    api: z.array(z.string()),
    componentDescription: z.string().nullable(),
    componentName: z.string(),
    deps: z.array(z.string()),
    propsTypeCode: z.string().nullable(),
});

const isMissingExpectedFileError = (error: unknown): boolean => {
    if (!(error instanceof Error)) {
        return false;
    }

    return error.message.includes('ENOENT') || error.message.includes('Path does not exist: ');
};

const isInsideComponentsScope = (resolvedPath: string): boolean => {
    const componentsRootPath = path.resolve(process.cwd(), 'src/components');

    return resolvedPath === componentsRootPath || resolvedPath.startsWith(`${componentsRootPath}${path.sep}`);
};

const toErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : 'Unknown parser error.');

export const getComponentSummary = createTool({
    name: TOOL.GET_COMPONENT_SUMMARY,
    description: 'Parses a component file and returns a standardized component-only summary object.',
    inputSchemaAppendix,
    outputSchemaAppendix: {
        issues: z.array(ComponentIssueSchema).optional(),
        summary: ComponentSummarySchema.optional(),
    },
    execute: async ({ inputPath }) => {
        const componentFilePath = path.resolve(process.cwd(), inputPath);

        if (!isInsideComponentsScope(componentFilePath)) {
            return {
                content: [
                    {
                        type: 'text' as const,
                        text: 'Component summary is allowed only for files under src/components/**.',
                    },
                ],
                structuredContent: {
                    status: 'warning' as const,
                    message: 'Component summary is allowed only for files under src/components/**.',
                    issues: [
                        {
                            level: 'warn' as const,
                            message:
                                'Input path is outside allowed scope. Provide a component path under src/components/**.',
                        },
                    ],
                },
            };
        }

        try {
            await access(componentFilePath);
            const summary = await extractComponentSummaryFromFile(componentFilePath);

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: `Component summary is ready for ${componentFilePath}.`,
                    },
                ],
                structuredContent: {
                    status: 'success' as const,
                    message: 'Component summary extracted successfully.',
                    summary,
                    issues: [],
                },
            };
        } catch (error: unknown) {
            if (isMissingExpectedFileError(error)) {
                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: 'Component file not found for the provided path.',
                        },
                    ],
                    structuredContent: {
                        status: 'warning' as const,
                        message: 'Component file not found for the provided path.',
                        issues: [
                            {
                                level: 'warn' as const,
                                message: 'Component summary not generated. Provide a valid component .tsx file path.',
                            },
                        ],
                    },
                };
            }

            return {
                content: [
                    {
                        type: 'text' as const,
                        text: 'Component summary extraction failed while parsing the file.',
                    },
                ],
                structuredContent: {
                    status: 'warning' as const,
                    message: 'Component summary extraction failed while parsing the file.',
                    issues: [
                        {
                            level: 'warn' as const,
                            message: `Component parser error: ${toErrorMessage(error)}`,
                        },
                    ],
                },
            };
        }
    },
});
