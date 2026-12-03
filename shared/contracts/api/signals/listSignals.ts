import { z } from 'zod';
import { signalConstraints, signalCategoryCodeValues } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';

/** Stable per-category numeric keyset; API cursors are not signal identities. */
export const SignalListCursor_Schema = z.string().regex(
    /^[A-Z]{3}:[1-9][0-9]*:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
).refine((cursor) => {
    const [category, index] = cursor.split(':');
    return signalCategoryCodeValues.includes(category as (typeof signalCategoryCodeValues)[number]) &&
        Number.isSafeInteger(Number(index)) && Number(index) <= 2147483647;
}, { message: 'Invalid signal cursor' });

export function makeListCursor(row: { category: string; index: number; id: string }): string {
    return `${row.category}:${row.index}:${row.id}`;
}

export function parseListCursor(cursor: string): { category: (typeof signalCategoryCodeValues)[number]; index: number; id: string } {
    const value = SignalListCursor_Schema.parse(cursor).split(':');
    return { category: value[0] as (typeof signalCategoryCodeValues)[number], index: Number(value[1]), id: value[2]! };
}

export const ListSignals_Input_Schema = z
    .object({
        category: z.enum(signalConstraints.category.enum).optional(),
        area: z.enum(signalConstraints.areas.items.enum).optional(),
        setId: z.string().trim().min(1).max(128).optional(),
        limit: z.coerce.number<string | number>().int().min(1).max(50).default(20),
        cursor: SignalListCursor_Schema.optional(),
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
