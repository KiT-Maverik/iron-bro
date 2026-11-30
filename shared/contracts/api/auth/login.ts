import { z } from 'zod';

import { authEmail, authResponse, password } from '@generics';

export const login_RequestPayload = z.object({
    email: authEmail,
    password,
});

export type Login_RequestPayload = z.infer<typeof login_RequestPayload>;

export const login_ResponsePayload = authResponse;

export type Login_ResponsePayload = z.infer<typeof login_ResponsePayload>;
