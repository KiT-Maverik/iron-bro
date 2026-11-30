import type { SuffixFilesContext } from '@mcp/schemas';

export const suffixFilesToMarkdown = (object: SuffixFilesContext): string[] =>
    Object.entries(object.content).map(([key, value]) => `- ${key}: ${value.mask} — ${value.description}`);
