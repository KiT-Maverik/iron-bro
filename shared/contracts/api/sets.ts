import { z } from 'zod';
import { PublicSignalSummary_Schema } from './signals/common';
import { signalConstraints } from '@iron-bro/db/safe';

/** Public identity only: membership arrays are not duplicated in list responses. */
export const SignalSetSummary_Schema = z
    .object({
        id: z.uuid(),
        slug: z
            .string()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
            .max(160),
        name: z.string().trim().min(1).max(300),
        description: z.string().trim().min(1).max(8000).nullable(),
    })
    .strict();

export const ListSignalSets_Output_Schema = z
    .object({
        sets: z.array(SignalSetSummary_Schema),
    })
    .strict();

/** Accept canonical public slugs and legacy UUID deep links. */
export const GetSignalSet_Input_Schema = z
    .object({
        id: z.union([
            z.uuid(),
            z
                .string()
                .min(1)
                .max(160)
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        ]),
    })
    .strict();

export const GetSignalSet_Output_Schema = SignalSetSummary_Schema.safeExtend({
    signalCount: z.number().int().nonnegative(),
    areas: z.array(z.enum(signalConstraints.areas.items.enum)),
    categories: z.array(
        z
            .object({
                category: z.enum(signalConstraints.category.enum),
                count: z.number().int().positive(),
            })
            .strict(),
    ),
    signals: z.array(PublicSignalSummary_Schema),
}).strict();

export type GetSignalSet_Input = z.infer<typeof GetSignalSet_Input_Schema>;
export type GetSignalSet_Output = z.infer<typeof GetSignalSet_Output_Schema>;

export type SignalSetSummary = z.infer<typeof SignalSetSummary_Schema>;
export type ListSignalSets_Output = z.output<typeof ListSignalSets_Output_Schema>;
