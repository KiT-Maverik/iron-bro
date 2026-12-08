import { z } from 'zod';
import {
    reportedCheckStatuses,
    reportPlaceholderValues,
    reviewCheckConstraints,
    signalStatisticParameters,
} from '@iron-bro/db/safe';
import { SignalId_Input_Schema } from './common';

/** Independent, privacy-filtered public dimensions. Missing values are unknown, not zero. */
const Count_Schema = z.number().int().nonnegative();
export const SignalStatistics_Schema = z
    .object({
        delivery: z.object({ served: Count_Schema.optional() }).strict(),
        checkStatus: z.partialRecord(z.enum(reportedCheckStatuses), Count_Schema),
        finding: z.partialRecord(z.enum(reviewCheckConstraints.finding.enum), Count_Schema),
        userVerdict: z.partialRecord(z.enum(reviewCheckConstraints.userVerdict.enum), Count_Schema),
        agentProposition: z.partialRecord(z.enum(reviewCheckConstraints.agentProposition.enum), Count_Schema),
        verdictAgreement: z.partialRecord(z.enum(['agree', 'disagree']), Count_Schema),
        fixStatus: z.partialRecord(z.enum(reviewCheckConstraints.fixStatus.enum), Count_Schema),
        userNote: z.partialRecord(z.enum(['provided', ...reportPlaceholderValues]), Count_Schema),
        signalFeedback: z.partialRecord(z.enum(reviewCheckConstraints.signalFeedback.enum), Count_Schema),
    })
    .strict();
export type SignalStatistics = z.infer<typeof SignalStatistics_Schema>;

/** The preexisting flat statistics API remains supported for backward compatibility. */
export const GetSignalStatistics_Input_Schema = SignalId_Input_Schema;
export const GetSignalStatistics_Output_Schema = z
    .object({
        signalId: z.uuid(),
        buckets: z
            .array(
                z
                    .object({
                        parameter: z.enum(signalStatisticParameters),
                        value: z.string(),
                        count: Count_Schema,
                    })
                    .strict(),
            )
            .nullable(),
    })
    .strict();
export type GetSignalStatistics_Input = z.input<typeof GetSignalStatistics_Input_Schema>;
export type GetSignalStatistics_Output = z.output<typeof GetSignalStatistics_Output_Schema>;
