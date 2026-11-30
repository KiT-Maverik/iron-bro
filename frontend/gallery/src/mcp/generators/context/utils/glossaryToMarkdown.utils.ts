import type { GlossaryContext } from '@mcp/schemas';

export const glossaryToMarkdown = (object: GlossaryContext): string[] =>
    Object.entries(object.content).map(([key, value]) => `- ${key}: ${value}`);
