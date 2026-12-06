import { z } from 'zod';

/**
 * Iron Bro 2.0's canonical capability registry. FALSE means unavailable only
 * during the rolling contribution restriction; all capabilities are available
 * by default to a new / unrestricted account. This is NOT a payment tier.
 */
export const CONTRIBUTION_CAPABILITIES = {
    'review:start-sequential': true,
    'review:resume-existing': true,
    'review:report-issued': true,
    'review:recover-distributed-assignment': true,
    'review:read-history': true,
    'review:finish-existing': true,
    'review:create-distributed': false,
    'review:sample-signals': false,
    'signals:premium-delivery': false,
    'signals:use-saved-profile': false,
    'signals:use-thresholds': false,
    'review-profile:read': true,
    'review-profile:write': false,
    'thresholds:read': true,
    'thresholds:write': false,
    'private-set:read': true,
    'private-set:write': false,
    'ci:read-issued-token': true,
    'ci:create-token': false,
    'ci:revoke-token': true,
} as const;

export type ContributionCapability = keyof typeof CONTRIBUTION_CAPABILITIES;
export const ContributionAccessMode_Schema = z.enum(['the-high-ground', 'ainakin-slopwalker']);
export const ContributionCapability_Schema = z.enum(
    Object.keys(CONTRIBUTION_CAPABILITIES) as [ContributionCapability, ...ContributionCapability[]],
);

/** Pure output contract — G/J decide where to expose the authenticated read. */
export const ContributionEntitlement_Output_Schema = z
    .object({
        tier: ContributionAccessMode_Schema,
        restrictionExpiresAt: z.iso.datetime().nullable(),
        capabilities: z.record(ContributionCapability_Schema, z.boolean()),
    })
    .strict();

export const CONTRIBUTION_ACCESS_LABELS = {
    'the-high-ground': 'The High Ground',
    'ainakin-slopwalker': 'Ainakin Slopwalker',
} as const;

export type ContributionAccessMode = z.infer<typeof ContributionAccessMode_Schema>;
export type ContributionEntitlement_Output = z.output<typeof ContributionEntitlement_Output_Schema>;
