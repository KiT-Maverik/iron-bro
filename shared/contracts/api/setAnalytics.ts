import { z } from 'zod';

/** A null count is privacy-suppressed, NOT zero. Outcomes are self-reported. */
export const GetSignalSetAnalytics_Output_Schema = z
    .object({
        setId: z.string().min(1),
        available: z.boolean(),
        setPageRequests: z.number().int().nonnegative().nullable(),
        issuedChecks: z.number().int().nonnegative().nullable(),
        checked: z.number().int().nonnegative().nullable(),
        suspected: z.number().int().nonnegative().nullable(),
        confirmed: z.number().int().nonnegative().nullable(),
        falsePositive: z.number().int().nonnegative().nullable(),
        confirmationRate: z.number().min(0).max(1).nullable(),
    })
    .strict();

export type GetSignalSetAnalytics_Output = z.infer<typeof GetSignalSetAnalytics_Output_Schema>;
