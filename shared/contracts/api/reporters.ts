import { z } from 'zod';
import { McpReporter_Schema } from '../mcp/common';
import { PublicSignalSummary_Schema } from './signals/common';

/**
 * Public URL identity is unrelated to users.id. No userId, email or
 * unapproved contributions can appear in these schemas.
 */
export const PublicReporter_Schema = McpReporter_Schema.safeExtend({
    id: z.uuid(),
    publishedSignalCount: z.number().int().nonnegative(),
});

const PageFields = {
    limit: z.coerce.number<string | number>().int().min(1).max(50).default(20),
    offset: z.coerce.number<string | number>().int().min(0).max(10000).default(0),
};

export const ListReporters_Input_Schema = z.object(PageFields).strict();
export const ListReporters_Output_Schema = z
    .object({
        reporters: z.array(PublicReporter_Schema).max(50),
        total: z.number().int().nonnegative(),
        hasMore: z.boolean(),
    })
    .strict();

export const GetReporter_Input_Schema = z
    .object({
        id: z.uuid(),
        ...PageFields,
    })
    .strict();

export const GetReporter_Output_Schema = z
    .object({
        reporter: PublicReporter_Schema,
        signals: z.array(PublicSignalSummary_Schema).max(50),
        hasMore: z.boolean(),
    })
    .strict();

export type PublicReporter = z.output<typeof PublicReporter_Schema>;
export type ListReporters_Input = z.input<typeof ListReporters_Input_Schema>;
export type ListReporters_Output = z.output<typeof ListReporters_Output_Schema>;
export type GetReporter_Input = z.input<typeof GetReporter_Input_Schema>;
export type GetReporter_Output = z.output<typeof GetReporter_Output_Schema>;
