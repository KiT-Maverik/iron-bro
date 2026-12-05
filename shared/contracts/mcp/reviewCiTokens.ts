import { z } from 'zod';

export const CreateReviewCiToken_Input_Schema = z
    .object({
        reviewSessionId: z
            .uuid()
            .describe('Your existing logical review UUID; the token will be scoped to exactly this review.'),
        expiresInDays: z
            .number()
            .int()
            .min(1)
            .max(365)
            .optional()
            .describe('Expiration 1–365 days; defaults to 30 days.'),
    })
    .strict()
    .describe(
        'Issue a High Ground-only single-review CI read credential, returned ONCE. Issuance requires ci:create-token within a protected transaction; a valid existing token remains readable during Ainakin restriction and after historical subscription expiry. Store as a CI secret; never upload as source or report.',
    );
export const CreateReviewCiToken_Output_Schema = z
    .object({
        tokenId: z.uuid().describe('Identifier used to revoke this token later; not an access credential.'),
        token: z
            .string()
            .regex(/^ibci_[a-f0-9]{64}$/)
            .describe('Secret bearer credential displayed exactly once; never share or log.'),
        expiresAt: z.iso.datetime().describe('UTC expiration of the bearer token.'),
        scope: z.literal('review:results:read').describe('Read-only, one-review results scope.'),
    })
    .strict()
    .describe('Sensitive, newly issued CI bearer credential; protect it as a secret.');
export const RevokeReviewCiToken_Input_Schema = z
    .object({
        tokenId: z.uuid().describe('Identifier of an existing token owned by the authenticated user.'),
    })
    .strict()
    .describe('Immediately revoke a review CI token; this does not delete the review.');
export const RevokeReviewCiToken_Output_Schema = z
    .object({
        revoked: z.literal(true).describe('Token revoked and no longer authorizes results reads.'),
    })
    .strict()
    .describe('Confirmation that CI credential has been revoked.');
export type CreateReviewCiToken_Input = z.input<typeof CreateReviewCiToken_Input_Schema>;
export type RevokeReviewCiToken_Input = z.input<typeof RevokeReviewCiToken_Input_Schema>;

export type CreateReviewCiToken_Output = z.output<typeof CreateReviewCiToken_Output_Schema>;
export type RevokeReviewCiToken_Output = z.output<typeof RevokeReviewCiToken_Output_Schema>;
