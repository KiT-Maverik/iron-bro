import { z } from 'zod';

import { password_Constraints } from '@constraints';
import { password } from '@generics';

const currentPassword = z.string().min(1).max(password_Constraints.maxLength);

export const changePassword_RequestPayload = z.object({
    oldPassword: currentPassword,
    newPassword: password,
});

export type ChangePassword_RequestPayload = z.infer<typeof changePassword_RequestPayload>;

export const changePassword_ResponsePayload = z.object({
    success: z.literal(true),
});

export type ChangePassword_ResponsePayload = z.infer<typeof changePassword_ResponsePayload>;
