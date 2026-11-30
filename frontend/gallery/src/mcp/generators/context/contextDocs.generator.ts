import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { InstructionSchema, type InstructionContext } from '@mcp/schemas';
import { PERSISTENT_DIRECTORY } from '@mcp/constants';
import { INSTRUCTION_REFERENCE } from '@mcp/tools/getInstructions/constants';

import { contextToMarkdown } from './contextDocs.utils';

const OUTPUT_DIRECTORY = resolve(process.cwd(), PERSISTENT_DIRECTORY.GENERATED_CONTEXT);

const toContextFileSlug = (contextType: string): string => contextType.toLowerCase().replace(/\s+/g, '-');

const contextToStandaloneMarkdown = (context: InstructionContext): string => {
    const lines: string[] = [`# ${context.type}`, '', context.description.trim(), ''];

    lines.push(...contextToMarkdown(context));

    return `${lines.join('\n')}\n`;
};

const getContextsByType = (): Map<string, InstructionContext> => {
    const contextsByType = new Map<string, InstructionContext>();

    for (const [, instruction] of Object.entries(INSTRUCTION_REFERENCE) as [
        INSTRUCTION_TYPE,
        (typeof INSTRUCTION_REFERENCE)[INSTRUCTION_TYPE],
    ][]) {
        const parsedInstruction = InstructionSchema.parse(instruction);

        for (const context of parsedInstruction.contexts ?? []) {
            if (!contextsByType.has(context.type)) {
                contextsByType.set(context.type, context);
            }
        }
    }

    return contextsByType;
};

export const generateContextDocs = async (): Promise<void> => {
    await mkdir(OUTPUT_DIRECTORY, { recursive: true });

    for (const [contextType, context] of Array.from(getContextsByType().entries()).sort(([left], [right]) =>
        left.localeCompare(right),
    )) {
        const outputFilePath = resolve(OUTPUT_DIRECTORY, `${toContextFileSlug(contextType)}.ai.md`);

        await writeFile(outputFilePath, contextToStandaloneMarkdown(context), 'utf8');
        console.log(`written: ${outputFilePath}`);
    }
};

const isDirectRun = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

type DirectRunBootstrapOptions = {
    argvPath: string | undefined;
    exit: (code: number) => void;
    error: (...args: unknown[]) => void;
    modulePath: string;
    run: () => Promise<void>;
};

export const bootstrapContextGeneratorDirectRun = (
    options: DirectRunBootstrapOptions = {
        argvPath: process.argv[1],
        exit: (code) => {
            process.exit(code);
        },
        error: (...args: unknown[]) => {
            console.error(...args);
        },
        modulePath: fileURLToPath(import.meta.url),
        run: generateContextDocs,
    },
): boolean => {
    const directRun = Boolean(options.argvPath) && resolve(options.argvPath || '') === options.modulePath;

    if (!directRun) {
        return false;
    }

    options.run().catch((error) => {
        options.error('Failed to generate standalone context markdown files.');
        options.error(error);
        options.exit(1);
    });

    return true;
};

if (isDirectRun) {
    bootstrapContextGeneratorDirectRun();
}
