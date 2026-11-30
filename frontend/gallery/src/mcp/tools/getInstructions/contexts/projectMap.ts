import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PERSISTENT_FILE } from '@mcp/constants';
import { ContextType, type ProjectMapContext } from '@mcp/schemas/instruction';

const PROJECT_MAP_FILE_PATH = resolve(process.cwd(), PERSISTENT_FILE.PROJECT_MAP);
const PROJECT_MAP_FILE_CONTENT = readFileSync(PROJECT_MAP_FILE_PATH, 'utf8');

export const PROJECT_MAP_CONTEXT = {
    type: ContextType.PROJECT_MAP,
    description:
        'Repository project map that describes the workspace structure, permanent files, and their intended usage.',
    content: PROJECT_MAP_FILE_CONTENT,
} satisfies ProjectMapContext;
