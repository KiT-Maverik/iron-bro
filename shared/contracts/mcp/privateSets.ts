import { z } from 'zod';
import { safeDisplayNamePattern, privateSignalSetConstraints, ironbroProfileTextLength } from '@iron-bro/db/safe';

export const PrivateSet_Schema = z
    .object({
        id: z.uuid().describe('Owner-private UUID usable as setId only with active Premium.'),
        name: z.string().describe('Private collection name.'),
        description: z.string().nullable().describe('Private optional description.'),
        revision: z.number().int().positive().describe('Optimistic update revision.'),
        signalIds: z.array(z.string()).optional().describe('Members present on detail read or save.'),
        createdAt: z.iso.datetime().describe('Creation timestamp.'),
        updatedAt: z.iso.datetime().describe('Modification timestamp.'),
    })
    .strict()
    .describe('Owner-private published signal collection; never publicly listed.');
export const GetPrivateSets_Input_Schema = z
    .object({
        setId: z.uuid().optional().describe('Read one owned set with members, or omit for compact list.'),
    })
    .strict()
    .describe('Read your own private signal sets without account IDs.');
export const GetPrivateSets_Output_Schema = z
    .object({
        sets: z.array(PrivateSet_Schema).describe('Authenticated owner-private collections only.'),
    })
    .strict()
    .describe('Private set list or detail.');
export const SavePrivateSet_Input_Schema = z
    .object({
        setId: z.uuid().optional().describe('Omit to create; supply to update a private set.'),
        expectedRevision: z.number().int().positive().optional().describe('Required on update to avoid lost edits.'),
        name: z
            .string()
            .trim()
            .refine(
                (value) => ironbroProfileTextLength(value) >= privateSignalSetConstraints.name.minLength,
                'Name is too short',
            )
            .refine(
                (value) => ironbroProfileTextLength(value) <= privateSignalSetConstraints.name.maxLength,
                'Name is too long',
            )
            .regex(safeDisplayNamePattern)
            .describe('Private set name.'),
        description: z
            .string()
            .trim()
            .refine(
                (value) => ironbroProfileTextLength(value) >= privateSignalSetConstraints.description.minLength,
                'Description is too short',
            )
            .refine(
                (value) => ironbroProfileTextLength(value) <= privateSignalSetConstraints.description.maxLength,
                'Description is too long',
            )
            .regex(safeDisplayNamePattern)
            .nullable()
            .optional()
            .describe('Private optional description; null clears.'),
        signalIds: z
            .array(z.uuid())
            .max(2000)
            .describe('Complete membership of existing published signal IDs. Duplicate or unknown IDs are rejected.'),
    })
    .strict()
    .describe('Create or replace an owner-private Premium signal collection.');
export const SavePrivateSet_Output_Schema = z
    .object({
        set: PrivateSet_Schema.required({ signalIds: true }).describe('Saved private set and exact member IDs.'),
    })
    .strict()
    .describe('Confirmation of private-set write.');
export const DeletePrivateSet_Input_Schema = z
    .object({
        setId: z.uuid().describe('Owner-private set to delete; cannot affect curated public sets.'),
    })
    .strict()
    .describe('Delete a private Premium collection.');
export const DeletePrivateSet_Output_Schema = z
    .object({
        deleted: z.literal(true).describe('True if the owner-private set was removed.'),
    })
    .strict()
    .describe('Confirmed private-set deletion.');
export type GetPrivateSets_Input = z.input<typeof GetPrivateSets_Input_Schema>;
export type SavePrivateSet_Input = z.input<typeof SavePrivateSet_Input_Schema>;
export type DeletePrivateSet_Input = z.input<typeof DeletePrivateSet_Input_Schema>;

export type GetPrivateSets_Output = z.output<typeof GetPrivateSets_Output_Schema>;
export type SavePrivateSet_Output = z.output<typeof SavePrivateSet_Output_Schema>;
export type DeletePrivateSet_Output = z.output<typeof DeletePrivateSet_Output_Schema>;
