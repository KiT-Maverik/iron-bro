import { z } from 'zod';

export const ReviewAnonymizationDelay_Schema = z.enum(['off', '1h', '4h', '6h', '8h', '12h', '24h']);
export const WebAnonymizationPolicy_Response_Schema = z
    .object({
        anonymizationDelay: ReviewAnonymizationDelay_Schema,
    })
    .strict();
export const WebAnonymizationPolicy_UpdateRequest_Schema = z
    .object({
        anonymizationDelay: ReviewAnonymizationDelay_Schema,
        expectedAnonymizationDelay: ReviewAnonymizationDelay_Schema,
    })
    .strict();
export const ReviewAnonymizationConsent_Request_Schema = z.object({ reviewSessionId: z.uuid() }).strict();
export const ReviewAnonymizationConsent_Response_Schema = z
    .object({
        authorizationToken: z.string().regex(/^ibanon_[A-Za-z0-9_-]{43}$/),
        expiresAt: z.iso.datetime(),
    })
    .strict();
