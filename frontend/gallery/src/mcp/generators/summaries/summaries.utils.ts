import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';

type SummaryExtractor = (filePath: string) => Promise<unknown>;

type SummaryGeneratorConfig = {
    extractSummary: SummaryExtractor;
    matcher: (filePath: string) => boolean;
    rootPath: string;
    toolName: string;
    summaryLabel: string;
};

const DEFAULT_IGNORED_DIRECTORIES = new Set(['.git', '.idea', 'docs', 'dist', 'node_modules', 'test-results']);

const toPosixPath = (value: string): string => value.split(sep).join('/');

export const toDocFilePath = (sourceFilePath: string): string => {
    const extension = extname(sourceFilePath);
    const baseName = sourceFilePath.slice(0, sourceFilePath.length - extension.length);

    return `${baseName}.ai.md`;
};

export const renderSummaryMarkdown = (sourceFilePath: string, summary: unknown, toolName: string): string => {
    const sourcePath = toPosixPath(relative(process.cwd(), sourceFilePath));
    const summaryJson = JSON.stringify(summary, null, 2);
    const lines = [
        `# ${sourcePath}`,
        '',
        `@source ${sourcePath}`,
        `@tool ${toolName}`,
        '',
        '```json',
        summaryJson,
        '```',
        '',
    ];

    return lines.join('\n');
};

export const changelogToMarkdown = (functionalZone: string, logs: Record<string, string>): string => {
    const lines: string[] = [`# ${functionalZone}`, ''];
    const entries = Object.entries(logs);

    if (entries.length === 0) {
        lines.push('No changelog files found for this zone.');
        lines.push('');
        return lines.join('\n');
    }

    for (const [filePath, content] of entries) {
        lines.push(`## ${filePath}`);
        lines.push('```md');
        lines.push(content);
        lines.push('```');
        lines.push('');
    }

    return lines.join('\n');
};

export const generateSummaryDocForFile = async (
    extractSummary: SummaryExtractor,
    toolName: string,
    sourceFilePath: string,
): Promise<boolean> => {
    let summary: unknown;

    try {
        summary = await extractSummary(sourceFilePath);
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'summary generation failed';
        console.warn(`skipped: ${sourceFilePath} (${errorMessage})`);
        return false;
    }

    const outputFilePath = toDocFilePath(sourceFilePath);
    const markdown = renderSummaryMarkdown(sourceFilePath, summary, toolName);

    await mkdir(dirname(outputFilePath), { recursive: true });
    await writeFile(outputFilePath, markdown, 'utf8');
    console.log(`written: ${outputFilePath}`);

    return true;
};

export const discoverFiles = async (rootPath: string, matcher: (filePath: string) => boolean): Promise<string[]> => {
    const absoluteRootPath = resolve(process.cwd(), rootPath);
    const matches: string[] = [];

    const visit = async (directoryPath: string): Promise<void> => {
        const entries = await readdir(directoryPath, { withFileTypes: true });

        for (const entry of entries) {
            const entryPath = join(directoryPath, entry.name);

            if (entry.isDirectory()) {
                if (!DEFAULT_IGNORED_DIRECTORIES.has(entry.name)) {
                    await visit(entryPath);
                }
                continue;
            }

            if (!entry.isFile()) {
                continue;
            }

            if (matcher(entryPath)) {
                matches.push(entryPath);
            }
        }
    };

    await visit(absoluteRootPath);
    matches.sort((left, right) => left.localeCompare(right));

    return matches;
};

export const generateSummariesByConfig = async ({
    extractSummary,
    matcher,
    rootPath,
    toolName,
    summaryLabel,
}: SummaryGeneratorConfig): Promise<void> => {
    const filePaths = await discoverFiles(rootPath, matcher);
    let generatedCount = 0;

    for (const filePath of filePaths) {
        const generated = await generateSummaryDocForFile(extractSummary, toolName, filePath);

        if (generated) {
            generatedCount += 1;
        }
    }

    console.log(`generated ${summaryLabel} AI docs: ${generatedCount}`);
};
