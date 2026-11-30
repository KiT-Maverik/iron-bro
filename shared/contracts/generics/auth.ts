import { z } from 'zod';

import { User_GenericResponsePayload } from './user';

export const authEmail = z.string().trim().min(3).max(320).email();
export const accessToken = z.string().min(1);

export const authResponse = z.object({
    accessToken,
    user: User_GenericResponsePayload,
});

export const refreshSessionResponse = z.object({
    accessToken,
});

export const logoutResponse = z.object({
    success: z.literal(true),
});

export type AuthEmail = z.infer<typeof authEmail>;
export type AuthResponse = z.infer<typeof authResponse>;
export type RefreshSessionResponse = z.infer<typeof refreshSessionResponse>;
export type LogoutResponse = z.infer<typeof logoutResponse>;
