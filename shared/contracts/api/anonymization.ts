import { z } from 'zod';

/** A short-lived OTP-confirmed capability for manual closed-review deletion. */
export const ReviewAnonymizationConsent_Request_Schema = z.object({ reviewSessionId: z.uuid() }).strict();
export const ReviewAnonymizationConsent_Response_Schema = z
    .object({
        authorizationToken: z.string().regex(/^ibanon_[A-Za-z0-9_-]{43}$/),
        expiresAt: z.iso.datetime(),
    })
    .strict();
