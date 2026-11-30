import type { McpArchitectureContext } from '@mcp/schemas';

export const mcpArchitectureToMarkdown = (object: McpArchitectureContext): string[] =>
    object.content.map((schema) => `- ${schema.name}: ${schema.description}`);
