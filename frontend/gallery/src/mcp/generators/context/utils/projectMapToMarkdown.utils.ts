import type { ProjectMapContext } from '@mcp/schemas';

export const projectMapToMarkdown = (object: ProjectMapContext): string[] => [object.content.trim()];
