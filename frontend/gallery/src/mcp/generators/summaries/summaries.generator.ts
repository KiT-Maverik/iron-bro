import { mkdir, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PERSISTENT_DIRECTORY, TOOL } from '@mcp/constants';
import { FUNCTIONAL_ZONES, type FunctionalZone } from '@mcp/schemas';
import { getZoneLogs } from '@mcp/tools/getLogs/getLogs.utils';
import { getZonePendingTests } from '@mcp/tools/getPendingTests/getPendingTests.utils';
import { extractComponentSummaryFromFile } from '@mcp/tools/getComponentSummary/getComponentSummary.utils';
import { extractE2ESummaryFromFile } from '@mcp/tools/getE2eSummary/getE2eSummary.utils';
import { extractUnitSpecSummaryFromFile } from '@mcp/tools/getUnitSpecSummary/getUnitSpecSummary.utils';

import { changelogToMarkdown, generateSummariesByConfig } from './summaries.utils';

const CHANGE_LOGS_OUTPUT_DIRECTORY = resolve(process.cwd(), PERSISTENT_DIRECTORY.GENERATED_CHANGE_LOGS);
const PENDING_TESTS_OUTPUT_DIRECTORY = resolve(process.cwd(), PERSISTENT_DIRECTORY.GENERATED_PENDING_TESTS);

export const isComponentFile = (filePath: string): boolean => {
    if (!filePath.endsWith('.tsx')) {
        return false;
    }

    const parentDirectoryName = basename(dirname(filePath));
    const fileName = basename(filePath);

    return fileName === `${parentDirectoryName}.tsx`;
};

const isE2ESpecFile = (filePath: string): boolean => /\.e2e\.spec\.tsx?$/.test(filePath);

const isUnitSpecFile = (filePath: string): boolean => /\.unit\.spec\.tsx?$/.test(filePath);

const generateChangeLogSummaries = async (): Promise<void> => {
    await mkdir(CHANGE_LOGS_OUTPUT_DIRECTORY, { recursive: true });

    const logsByZone = Object.fromEntries(
        await Promise.all(
            FUNCTIONAL_ZONES.map(async (functionalZone) => {
                return [functionalZone, await getZoneLogs(functionalZone)] as const;
            }),
        ),
    ) as Record<FunctionalZone, Record<string, string>>;

    for (const functionalZone of FUNCTIONAL_ZONES) {
        const markdown = changelogToMarkdown(functionalZone, logsByZone[functionalZone]);
        const outputFilePath = resolve(CHANGE_LOGS_OUTPUT_DIRECTORY, `${functionalZone}.ai.md`);

        await writeFile(outputFilePath, markdown, 'utf8');
        console.log(`written: ${outputFilePath}`);
    }
};

const generatePendingTestsSummaries = async (): Promise<void> => {
    await mkdir(PENDING_TESTS_OUTPUT_DIRECTORY, { recursive: true });

    for (const functionalZone of FUNCTIONAL_ZONES) {
        const { pendingTests, specFileCount } = await getZonePendingTests(functionalZone);
        const payload = {
            functionalZone,
            specFileCount,
            pendingTests,
        };
        const markdown = [
            `# Pending tests: ${functionalZone}`,
            '',
            `@tool ${TOOL.GET_PENDING_TESTS}`,
            '',
            '```json',
            JSON.stringify(payload, null, 2),
            '```',
            '',
        ].join('\n');
        const outputFilePath = resolve(PENDING_TESTS_OUTPUT_DIRECTORY, `${functionalZone}.ai.md`);

        await writeFile(outputFilePath, markdown, 'utf8');
        console.log(`written: ${outputFilePath}`);
    }
};

export const generateSummaries = async (): Promise<void> => {
    await generateChangeLogSummaries();
    await generatePendingTestsSummaries();

    await generateSummariesByConfig({
        extractSummary: extractComponentSummaryFromFile,
        matcher: isComponentFile,
        rootPath: 'src/components',
        summaryLabel: 'component',
        toolName: TOOL.GET_COMPONENT_SUMMARY,
    });

    await generateSummariesByConfig({
        extractSummary: extractUnitSpecSummaryFromFile,
        matcher: isUnitSpecFile,
        rootPath: '.',
        summaryLabel: 'unit spec',
        toolName: TOOL.GET_UNIT_SPEC_SUMMARY,
    });

    await generateSummariesByConfig({
        extractSummary: extractE2ESummaryFromFile,
        matcher: isE2ESpecFile,
        rootPath: '.',
        summaryLabel: 'E2E',
        toolName: TOOL.GET_E2E_SUMMARY,
    });
};

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
    generateSummaries().catch((error) => {
        console.error('Failed to generate summaries.');
        console.error(error);
        process.exit(1);
    });
}
