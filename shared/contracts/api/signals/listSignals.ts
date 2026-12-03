import { z } from 'zod';
import { signalConstraints } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';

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
