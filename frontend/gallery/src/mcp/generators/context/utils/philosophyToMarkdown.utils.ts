import type { PhilosophyFullContext, PhilosophyOutlineContext } from '@mcp/schemas';

export const philosophyToMarkdown = (object: PhilosophyFullContext | PhilosophyOutlineContext): string[] => [
    object.content.trim(),
];
