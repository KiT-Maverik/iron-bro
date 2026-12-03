import { z } from 'zod';
import { signalConstraints } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';
import { McpSignalQuery_Schema } from '../../mcp';

export const ListSignals_Input_Schema = z
    .object({
        category: z.enum(signalConstraints.category.enum).optional(),
        area: z.enum(signalConstraints.areas.items.enum).optional(),
        setId: z.string().trim().min(1).max(128).optional(),
        limit: z.coerce.number<string | number>().int().min(1).max(50).default(20),
        cursor: z.string().trim().min(1).max(128).optional(),
    })
    .strict()
    .refine((value) => Boolean(value.category || value.area || value.setId), {
        message: 'Provide category, area, setId, or a combination',
    });

export const ListSignals_Output_Schema = z
    .object({
        signals: z.array(PublicSignalSummary_Schema).max(50),
        nextCursor: z.string().nullable(),
    })
    .strict();

export type ListSignals_Input = z.input<typeof ListSignals_Input_Schema>;
export type ListSignals_Output = z.output<typeof ListSignals_Output_Schema>;

/** Protected HTTP JSON-body catalog search; not an issuance API or public visitor listing. */
export const SearchReviewProfileSignals_Input_Schema = McpSignalQuery_Schema.describe(
    'Authenticated owner-only profile-aware signal catalog query. The backend verifies Premium entitlement before using saved profiles or private sets.',
);
export const SearchReviewProfileSignals_Output_Schema = ListSignals_Output_Schema.safeExtend({
    effectiveFilters: McpSignalQuery_Schema.omit({ reviewProfileId: true, cursor: true }).optional(),
}).describe('Read-only catalog selection; no delivery, report obligation or issuance statistics.');
export type SearchReviewProfileSignals_Input = z.input<typeof SearchReviewProfileSignals_Input_Schema>;
export type SearchReviewProfileSignals_Output = z.output<typeof SearchReviewProfileSignals_Output_Schema>;
