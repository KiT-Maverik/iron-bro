import { z } from 'zod';
import { indexSelectionSchema } from './indexes.schema.js';

const generateInput = indexSelectionSchema.extend({
    mode: z.literal('generate'),
});

const pageInput = z
    .object({
        mode: z.literal('page'),
        index: z.string().min(1).max(120),
        limit: z.number().int().min(1).max(50).default(10),
        cursor: z.string().min(1).max(4096).optional(),
        fields: z.array(z.string().min(1)).min(1).max(24).optional(),
    })
    .strict();

/** Query Entities supports producing snapshots and reading them a page at a time. */
export const QueryEntities_Input_Schema = z.discriminatedUnion('mode', [generateInput, pageInput]);

export const SnapshotCursor_Schema = z
    .object({
        version: z.literal(1),
        index: z.string(),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
        offset: z.number().int().min(0),
        fieldsHash: z.string().regex(/^[a-f0-9]{64}$/),
    })
    .strict();

export const SnapshotManifest_Schema = z
    .object({
        version: z.literal(1),
        index: z.string(),
        table: z.string(),
        name: z.string(),
        fields: z.array(z.string()).min(1),
        rows: z.number().int().min(0),
        totalRows: z.number().int().min(0),
        truncated: z.boolean(),
        sha256: z.string().regex(/^[a-f0-9]{64}$/),
    })
    .passthrough();
