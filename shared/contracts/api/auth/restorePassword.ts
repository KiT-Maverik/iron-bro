import { z } from 'zod';

import { authEmail } from '@generics';

export const restorePassword_RequestPayload = z.object({
    email: authEmail,
});

export type RestorePassword_RequestPayload = z.infer<typeof restorePassword_RequestPayload>;

export const restorePassword_ResponsePayload = z.object({
    message: z.string(),
});

export type RestorePassword_ResponsePayload = z.infer<typeof restorePassword_ResponsePayload>;
