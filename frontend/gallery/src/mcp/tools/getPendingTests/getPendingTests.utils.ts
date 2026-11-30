import { readFile, readdir } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';

import { FUNCTIONAL_ZONE, type FunctionalZone } from '@mcp/schemas';

const SPEC_FILE_REGEX = /\.(?:unit|e2e)\.spec\.tsx?$/;
const PENDING_TEST_REGEX =
    /\b(?:it|test)\s*\.\s*(todo|skip|fixme)\s*\(\s*(?:`([^`]+)`|"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)')?/;

export type PendingStatus = 'todo' | 'skip' | 'fixme';

export type PendingTest = {
    filePath: string;
    line: number;
    status: PendingStatus;
    title: string;
};

const toRepositoryRelativePath = (workspaceRoot: string, absolutePath: string): string =>
    relative(workspaceRoot, absolutePath).split(sep).join('/');

const collectSpecFilePaths = async (directoryPath: string): Promise<string[]> => {
    const entries = await readdir(directoryPath, { withFileTypes: true });
    const filePaths: string[] = [];

    for (const entry of entries) {
        const entryPath = join(directoryPath, entry.name);

        if (entry.isDirectory()) {
            filePaths.push(...(await collectSpecFilePaths(entryPath)));
            continue;
        }

        if (entry.isFile() && SPEC_FILE_REGEX.test(entry.name)) {
            filePaths.push(entryPath);
        }
    }

    return filePaths;
};

const normalizeTitle = (rawTitle: string | undefined): string => {
    if (!rawTitle) {
        return '(untitled pending test)';
    }

    return rawTitle.replace(/\\(['"`])/g, '$1').trim() || '(untitled pending test)';
};

export const extractPendingTestsFromSource = (
    content: string,
    filePath: string,
    workspaceRoot: string,
): PendingTest[] => {
    const pendingTests: PendingTest[] = [];
    const lines = content.split(/\r?\n/);
    const repositoryRelativePath = toRepositoryRelativePath(workspaceRoot, filePath);

    for (const [index, lineContent] of lines.entries()) {
        const match = lineContent.match(PENDING_TEST_REGEX);

        if (!match) {
            continue;
        }

        const status = match[1] as PendingStatus;
        const title = normalizeTitle(match[2] ?? match[3] ?? match[4]);

        pendingTests.push({
            filePath: repositoryRelativePath,
            line: index + 1,
            status,
            title,
        });
    }

    return pendingTests;
};

export const getZonePendingTests = async (
    functionalZone: FunctionalZone,
    workspaceRoot: string = process.cwd(),
): Promise<{ specFileCount: number; pendingTests: PendingTest[] }> => {
    const zoneRootPath = resolve(workspaceRoot, FUNCTIONAL_ZONE[functionalZone]);
    const specFilePaths = (await collectSpecFilePaths(zoneRootPath)).sort((left, right) => left.localeCompare(right));

    const perFileMatches = await Promise.all(
        specFilePaths.map(async (filePath) => {
            const content = await readFile(filePath, 'utf8');
            return extractPendingTestsFromSource(content, filePath, workspaceRoot);
        }),
    );

    const pendingTests = perFileMatches
        .flat()
        .sort(
            (left, right) =>
                left.filePath.localeCompare(right.filePath) ||
                left.line - right.line ||
                left.status.localeCompare(right.status),
        );

    return {
        specFileCount: specFilePaths.length,
        pendingTests,
    };
};
