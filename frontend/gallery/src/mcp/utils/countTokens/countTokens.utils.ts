import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { encoding_for_model, get_encoding, type TiktokenEncoding, type TiktokenModel } from 'tiktoken';

const DEFAULT_MODEL = 'gpt-5-codex';
const DEFAULT_ROOT = 'src';

const BINARY_EXTENSIONS = new Set([
    '.avif',
    '.bmp',
    '.class',
    '.dll',
    '.doc',
    '.docx',
    '.eot',
    '.exe',
    '.gif',
    '.gz',
    '.ico',
    '.jar',
    '.jpeg',
    '.jpg',
    '.lock',
    '.mov',
    '.mp3',
    '.mp4',
    '.otf',
    '.pdf',
    '.png',
    '.so',
    '.svg',
    '.tar',
    '.ttf',
    '.wav',
    '.webm',
    '.webp',
    '.woff',
    '.woff2',
    '.xls',
    '.xlsx',
    '.zip',
]);

const IGNORED_DIRS = new Set(['.git', '.idea', '.next', '.turbo', 'coverage', 'dist', 'node_modules']);

type Options = {
    encoding?: string;
    json: boolean;
    model: string;
    path: string;
};

type FileReport = {
    characters: number;
    lines: number;
    path: string;
    tokens: number;
};

type Report = {
    characters: number;
    filesCounted: number;
    filesSkipped: number;
    lines: number;
    root: string;
    tokenizer: string;
    tokens: number;
    topFiles: FileReport[];
};

const parseArgs = (argv: string[]): Options => {
    const options: Options = {
        encoding: undefined,
        json: false,
        model: DEFAULT_MODEL,
        path: DEFAULT_ROOT,
    };

    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];

        if (arg === '--json') {
            options.json = true;
            continue;
        }

        if (arg === '--model') {
            options.model = argv[index + 1] ?? options.model;
            index += 1;
            continue;
        }

        if (arg === '--encoding') {
            options.encoding = argv[index + 1] ?? options.encoding;
            index += 1;
            continue;
        }

        if (arg === '--path') {
            options.path = argv[index + 1] ?? options.path;
            index += 1;
        }
    }

    return options;
};

const toPosixRelative = (root: string, filePath: string) => path.relative(root, filePath).split(path.sep).join('/');

const isProbablyBinary = (filePath: string) => BINARY_EXTENSIONS.has(path.extname(filePath).toLowerCase());

const collectFiles = async (currentPath: string): Promise<string[]> => {
    const stat = await fs.stat(currentPath);
    if (stat.isFile()) {
        return [currentPath];
    }

    const entries = await fs.readdir(currentPath, { withFileTypes: true });
    const nested = await Promise.all(
        entries
            .filter((entry) => !IGNORED_DIRS.has(entry.name))
            .map(async (entry) => {
                const entryPath = path.join(currentPath, entry.name);
                if (entry.isDirectory()) {
                    return collectFiles(entryPath);
                }
                return [entryPath];
            }),
    );

    return nested.flat();
};

const buildEncoder = ({ encodingName, modelName }: { encodingName?: string; modelName: string }) => {
    if (encodingName) {
        return {
            type: 'encoding' as const,
            encoder: get_encoding(encodingName as TiktokenEncoding),
            source: `encoding:${encodingName}`,
        };
    }

    try {
        return {
            type: 'model' as const,
            encoder: encoding_for_model(modelName as TiktokenModel),
            source: `model:${modelName}`,
        };
    } catch {
        const fallback = 'o200k_base';
        return {
            type: 'fallback' as const,
            encoder: get_encoding(fallback),
            source: `fallback:${fallback}`,
        };
    }
};

const readText = async (filePath: string): Promise<string | null> => {
    const content = await fs.readFile(filePath, 'utf8');
    if (content.includes('\u0000')) {
        return null;
    }
    return content;
};

const printHuman = (report: Report) => {
    console.log('Token count report for ChatGPT');
    console.log(`Path: ${report.root}`);
    console.log(`Tokenizer source: ${report.tokenizer}`);
    console.log(`Files counted: ${report.filesCounted}`);
    console.log(`Files skipped: ${report.filesSkipped}`);
    console.log(`Characters: ${report.characters}`);
    console.log(`Lines: ${report.lines}`);
    console.log(`Tokens: ${report.tokens}`);
    console.log('--- Top files by tokens ---');
    for (const file of report.topFiles) {
        console.log(`${file.tokens.toString().padStart(8, ' ')}  ${file.path}`);
    }
};

export const runCountTokens = async () => {
    const options = parseArgs(process.argv.slice(2));
    const rootPath = path.resolve(process.cwd(), options.path);

    const { encoder, source } = buildEncoder({
        encodingName: options.encoding,
        modelName: options.model,
    });

    try {
        const allFiles = await collectFiles(rootPath);
        const resultFiles: FileReport[] = [];
        let filesSkipped = 0;
        let totalCharacters = 0;
        let totalLines = 0;
        let totalTokens = 0;

        for (const filePath of allFiles) {
            if (isProbablyBinary(filePath)) {
                filesSkipped += 1;
                continue;
            }

            const content = await readText(filePath).catch(() => null);
            if (content === null) {
                filesSkipped += 1;
                continue;
            }

            const tokens = encoder.encode(content).length;
            const lines = content.length === 0 ? 0 : content.split(/\r?\n/u).length;

            resultFiles.push({
                characters: content.length,
                lines,
                path: toPosixRelative(rootPath, filePath),
                tokens,
            });

            totalCharacters += content.length;
            totalLines += lines;
            totalTokens += tokens;
        }

        resultFiles.sort((a, b) => b.tokens - a.tokens || a.path.localeCompare(b.path));

        const report = {
            characters: totalCharacters,
            filesCounted: resultFiles.length,
            filesSkipped,
            lines: totalLines,
            root: rootPath,
            tokenizer: source,
            tokens: totalTokens,
            topFiles: resultFiles.slice(0, 15),
        };

        if (options.json) {
            console.log(JSON.stringify(report, null, 2));
        } else {
            printHuman(report);
        }
    } finally {
        encoder.free();
    }
};

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
    runCountTokens().catch((error) => {
        console.error('Failed to count tokens:', error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    });
}
