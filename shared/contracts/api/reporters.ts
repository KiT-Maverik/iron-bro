import { z } from 'zod';
import { ReporterPersona_Schema } from '../mcp/reporterPersona';
import { SignalReporter_Schema } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './signals/common';
import { OffsetPaginationQuery_Schema, PAGINATION_PAGE_SIZES } from './pagination';

/**
 * Opaque public URL identity is unrelated to users.id. Optional personal
 * fields are returned only after verified human acknowledgement + opt-in to
 * public display; never expose review-session/account foreign keys.
 */
export const PublicReporter_Schema = ReporterPersona_Schema.safeExtend({
    id: z.uuid(),
    firstName: SignalReporter_Schema.shape.firstName.nullable(),
    lastName: SignalReporter_Schema.shape.lastName.nullable(),
    linkedinId: SignalReporter_Schema.shape.linkedinId.nullable(),
    publishedSignalCount: z.number().int().nonnegative(),
});
export const ListReporters_Input_Schema = OffsetPaginationQuery_Schema;
export const ListReporters_Output_Schema = z
    .object({
        reporters: z.array(PublicReporter_Schema).max(Math.max(...PAGINATION_PAGE_SIZES)),
        total: z.number().int().nonnegative(),
        hasMore: z.boolean(),
    })
    .strict();
export const GetReporter_Input_Schema = z
    .object({
        id: z.uuid(),
        ...OffsetPaginationQuery_Schema.shape,
    })
    .strict();
export const GetReporter_Output_Schema = z
    .object({
        reporter: PublicReporter_Schema,
        signals: z.array(PublicSignalSummary_Schema).max(Math.max(...PAGINATION_PAGE_SIZES)),
        hasMore: z.boolean(),
    })
    .strict();

export type PublicReporter = z.output<typeof PublicReporter_Schema>;
export type ListReporters_Input = z.input<typeof ListReporters_Input_Schema>;
export type ListReporters_Output = z.output<typeof ListReporters_Output_Schema>;
export type GetReporter_Input = z.input<typeof GetReporter_Input_Schema>;
export type GetReporter_Output = z.output<typeof GetReporter_Output_Schema>;
