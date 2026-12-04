import { z } from 'zod';
import { signalConstraints, signalCategoryCodeValues } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';
import { McpSignalQuery_Schema } from '../../mcp';

type CursorFilters = {
    category?: (typeof signalCategoryCodeValues)[number];
    area?: (typeof signalConstraints.areas.items.enum)[number];
    setId?: string;
};

const CursorPosition_Schema = z
    .object({
        category: z.enum(signalCategoryCodeValues),
        index: z.number().int().min(1).max(2147483647),
        id: z.uuid(),
    })
    .strict();

const CursorPayload_Schema = z
    .object({
        v: z.literal(1),
        after: CursorPosition_Schema,
        filters: z
            .object({
                category: z.enum(signalCategoryCodeValues).nullable(),
                area: z.enum(signalConstraints.areas.items.enum).nullable(),
                setId: z.uuid().nullable(),
            })
            .strict(),
    })
    .strict();

function readCursorPayload(cursor: string) {
    if (!cursor.startsWith('v1.')) throw new Error('Unsupported signal cursor version');
    return CursorPayload_Schema.parse(JSON.parse(decodeURIComponent(cursor.slice(3))));
}

/** A cursor binds the last position to the category, area and set selection. */
export const SignalListCursor_Schema = z
    .string()
    .min(4)
    .max(4096)
    .refine(
        (cursor) => {
            try {
                readCursorPayload(cursor);
                return true;
            } catch {
                return false;
            }
        },
        { message: 'Invalid signal cursor' },
    );

export function makeListCursor(
    row: { category: (typeof signalCategoryCodeValues)[number]; index: number; id: string },
    filters: CursorFilters,
): string {
    const payload = {
        v: 1,
        // Project only the cursor position: callers may provide a full signal row.
        after: { category: row.category, index: row.index, id: row.id },
        filters: {
            category: filters.category ?? null,
            area: filters.area ?? null,
            setId: filters.setId ?? null,
        },
    } satisfies z.output<typeof CursorPayload_Schema>;
    return 'v1.' + encodeURIComponent(JSON.stringify(payload));
}

export function parseListCursor(cursor: string, filters: CursorFilters) {
    const { after, filters: original } = readCursorPayload(SignalListCursor_Schema.parse(cursor));
    if (
        original.category !== (filters.category ?? null) ||
        original.area !== (filters.area ?? null) ||
        original.setId !== (filters.setId ?? null)
    ) {
        throw new Error('Signal cursor filters do not match this request');
    }
    return after;
}

export const ListSignals_Input_Schema = z
    .object({
        category: z.enum(signalConstraints.category.enum).optional(),
        area: z.enum(signalConstraints.areas.items.enum).optional(),
        setId: z.uuid().optional(),
        limit: z.coerce.number<string | number>().int().min(1).max(50).default(20),
        cursor: SignalListCursor_Schema.optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
        if (!value.category && !value.area && !value.setId) {
            ctx.addIssue({ code: 'custom', message: 'Provide category, area, setId, or a combination' });
        }
        if (value.cursor) {
            try {
                parseListCursor(value.cursor, value);
            } catch {
                ctx.addIssue({
                    code: 'custom',
                    message: 'Cursor belongs to different filters or is invalid',
                    path: ['cursor'],
                });
            }
        }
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
