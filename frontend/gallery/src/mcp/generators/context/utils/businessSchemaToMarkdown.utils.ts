import type { BusinessSchemaContext } from '@mcp/schemas';

export const businessSchemaToMarkdown = (object: BusinessSchemaContext): string[] =>
    Object.entries(object.content).map(([key, value]) => `- ${key}: ${value}`);
