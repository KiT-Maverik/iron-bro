import { z } from 'zod';

/**
 * Owner-facing presentation contract. #241 owns storage, close-time snapshots,
 * worker execution and the implementation of /api/web/privacy/anonymization.
 * Off is null; changing this preference NEVER retroactively reschedules a review.
 */
export const AnonymizationDelayHours_Schema = z.union([
    z.literal(1),
    z.literal(4),
    z.literal(6),
    z.literal(8),
    z.literal(12),
    z.literal(24),
    z.literal(168),
    z.literal(720),
    z.null(),
]);
export const WebAnonymizationPreference_UpdateRequest_Schema = z
    .object({
        autoAnonymizeAfterHours: AnonymizationDelayHours_Schema,
        expectedAutoAnonymizeAfterHours: AnonymizationDelayHours_Schema,
    })
    .strict();
export const WebAnonymizationPreference_Response_Schema = z
    .object({
        ironbroId: z.uuid(),
        autoAnonymizeAfterHours: AnonymizationDelayHours_Schema,
        upcomingClosedReviews: z.array(
            z
                .object({
                    reviewSessionId: z.uuid(),
                    name: z.string().nullable(),
                    status: z.enum(['completed', 'cancelled']),
                    anonymizeAt: z.iso.datetime(),
                })
                .strict(),
        ),
    })
    .strict();
export type WebAnonymizationPreference_Response = z.output<typeof WebAnonymizationPreference_Response_Schema>;
export type WebAnonymizationPreference_UpdateRequest = z.input<typeof WebAnonymizationPreference_UpdateRequest_Schema>;
