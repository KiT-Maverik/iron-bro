import * as z from 'zod/v4';

export const ChangeLogRecord_Schema = z.object({
    action: z.string().min(1).describe('One-sentence summary of what changed.'),
    event: z.enum(['create', 'update', 'delete']).describe('Change event type.'),
    file: z.string().min(1).describe('Repository-relative path to the changed file.'),
    timestamp: z.number().int().nonnegative().describe('Unix timestamp in milliseconds when the change was recorded.'),
});

export type ChangeLogRecord = z.infer<typeof ChangeLogRecord_Schema>;
