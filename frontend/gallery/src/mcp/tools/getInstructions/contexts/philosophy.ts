import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PERSISTENT_FILE } from '@mcp/constants';

import { ContextType, type PhilosophyFullContext, type PhilosophyOutlineContext } from '@mcp/schemas/instruction';

const PHILOSOPHY_OUTLINE_FILE_PATH = resolve(process.cwd(), PERSISTENT_FILE.PHILOSOPHY_OUTLINE);
const PHILOSOPHY_FULL_FILE_PATH = resolve(process.cwd(), PERSISTENT_FILE.PHILOSOPHY_FULL);

const PHILOSOPHY_OUTLINE_FILE_CONTENT = readFileSync(PHILOSOPHY_OUTLINE_FILE_PATH, 'utf8');
const PHILOSOPHY_FULL_FILE_CONTENT = readFileSync(PHILOSOPHY_FULL_FILE_PATH, 'utf8');

export const PHILOSOPHY_OUTLINE_CONTEXT = {
    type: ContextType.PHILOSOPHY_OUTLINE,
    description:
        'Short framework philosophy summary describing architecture split, automation principle, and instruction inheritance.',
    content: PHILOSOPHY_OUTLINE_FILE_CONTENT,
} satisfies PhilosophyOutlineContext;

export const PHILOSOPHY_FULL_CONTEXT = {
    type: ContextType.PHILOSOPHY_FULL,
    description:
        'Full framework philosophy describing why the AI system is split between static knowledge and MCP automation, and how instruction inheritance should be applied.',
    content: PHILOSOPHY_FULL_FILE_CONTENT,
} satisfies PhilosophyFullContext;
