import { z } from 'zod';
import { PagePaginationQuery_Schema } from './pagination';
import { PublicSignalSummary_Schema } from './signals/common';
import { PublicCardPerformance_Schema } from './performanceScores';
import { SavePrivateSet_Input_Schema, DeletePrivateSet_Output_Schema } from '../mcp/privateSets';

/** Visibility controls access. Type remains editorial classification, not a visibility alias. */
export const OwnedSignalSetVisibility_Schema = z.enum(['private', 'public']);
export const OwnedSignalSet_Schema = z
    .object({
        id: z.uuid(),
        name: z.string(),
        description: z.string().nullable(),
        revision: z.number().int().positive(),
        visibility: OwnedSignalSetVisibility_Schema,
        /** User-owned Signal Sets are Community by editorial type, independent of visibility. */
        type: z.literal('community'),
        signalCount: z.number().int().nonnegative().optional(),
        categories: z.array(z.string()).optional(),
        areas: z.array(z.string()).optional(),
        slug: z.string().nullable(),
        signalIds: z.array(z.uuid()).optional(),
        createdAt: z.iso.datetime(),
        updatedAt: z.iso.datetime(),
    })
    .strict();

export const ListOwnedSignalSets_Input_Schema = PagePaginationQuery_Schema.safeExtend({
    setId: z.uuid().optional(),
}).strict();
export const ListOwnedSignalSets_Output_Schema = z
    .object({
        sets: z.array(OwnedSignalSet_Schema),
        totalCount: z.number().int().nonnegative(),
    })
    .strict();
export const SaveOwnedSignalSet_Input_Schema = SavePrivateSet_Input_Schema.safeExtend({
    visibility: OwnedSignalSetVisibility_Schema,
}).strict();
export const SaveOwnedSignalSet_Output_Schema = z
    .object({
        set: OwnedSignalSet_Schema.required({ signalIds: true }),
    })
    .strict();
export const DeleteOwnedSignalSet_Output_Schema = DeletePrivateSet_Output_Schema;
export type ListOwnedSignalSets_Input = z.input<typeof ListOwnedSignalSets_Input_Schema>;
export type ListOwnedSignalSets_Output = z.output<typeof ListOwnedSignalSets_Output_Schema>;
export type SaveOwnedSignalSet_Input = z.input<typeof SaveOwnedSignalSet_Input_Schema>;
export type SaveOwnedSignalSet_Output = z.output<typeof SaveOwnedSignalSet_Output_Schema>;
export type OwnedSignalSet = z.output<typeof OwnedSignalSet_Schema>;

/** Owner-only paged member cards, reusing the public SignalCard projection. */
export const OwnedSignalSetSignals_Input_Schema = PagePaginationQuery_Schema.safeExtend({
    setId: z.uuid(),
}).strict();
export const OwnedSignalSetSignals_Output_Schema = z
    .object({
        signals: z.array(
            PublicSignalSummary_Schema.safeExtend({
                performance: PublicCardPerformance_Schema.nullable(),
            }),
        ),
        totalCount: z.number().int().nonnegative(),
    })
    .strict();
export type OwnedSignalSetSignals_Input = z.input<typeof OwnedSignalSetSignals_Input_Schema>;
export type OwnedSignalSetSignals_Output = z.output<typeof OwnedSignalSetSignals_Output_Schema>;
