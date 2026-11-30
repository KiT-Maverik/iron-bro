import type { PlaybookContext } from '@mcp/schemas';

export const playbookToMarkdown = (object: PlaybookContext): string[] =>
    Object.entries(object.content).map(([instructionType, description]) => `- ${instructionType}: ${description}`);
