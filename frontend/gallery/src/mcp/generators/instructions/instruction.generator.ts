import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { INSTRUCTION_TYPE } from '@mcp/schemas/instructionType';
import { InstructionSchema } from '@mcp/schemas';
import { PERSISTENT_DIRECTORY } from '@mcp/constants';
import { INSTRUCTION_REFERENCE } from '@mcp/tools/getInstructions/constants';

import { instructionToMarkdown } from './instruction.utils';

const OUTPUT_DIRECTORY = resolve(process.cwd(), PERSISTENT_DIRECTORY.GENERATED_INSTRUCTIONS);

const toFileSlug = (instructionType: INSTRUCTION_TYPE): string => instructionType.toLowerCase().replace(/\s+/g, '-');

export const generateInstructionDocs = async (): Promise<void> => {
    await mkdir(OUTPUT_DIRECTORY, { recursive: true });

    for (const [instructionType, instruction] of Object.entries(INSTRUCTION_REFERENCE) as [
        INSTRUCTION_TYPE,
        (typeof INSTRUCTION_REFERENCE)[INSTRUCTION_TYPE],
    ][]) {
        const parsedInstruction = InstructionSchema.parse(instruction);
        const markdown = instructionToMarkdown(parsedInstruction);
        const outputFilePath = resolve(OUTPUT_DIRECTORY, `${toFileSlug(instructionType)}.ai.md`);

        await writeFile(outputFilePath, markdown, 'utf8');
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

export const bootstrapInstructionGeneratorDirectRun = (
    options: DirectRunBootstrapOptions = {
        argvPath: process.argv[1],
        exit: (code) => {
            process.exit(code);
        },
        error: (...args: unknown[]) => {
            console.error(...args);
        },
        modulePath: fileURLToPath(import.meta.url),
        run: generateInstructionDocs,
    },
): boolean => {
    const directRun = Boolean(options.argvPath) && resolve(options.argvPath || '') === options.modulePath;

    if (!directRun) {
        return false;
    }

    options.run().catch((error) => {
        options.error('Failed to generate instruction markdown files.');
        options.error(error);
        options.exit(1);
    });

    return true;
};

if (isDirectRun) {
    bootstrapInstructionGeneratorDirectRun();
}
