import { z } from 'zod';

import { User_Response_Schema } from '@art/db/safe';

import { password_Constraints } from '@constraints';

export const User_GenericResponsePayload = User_Response_Schema.omit({
    email: true,
});

export const user_genericResponse = User_GenericResponsePayload;

export const password = z
    .string()
    .min(password_Constraints.minLength)
    .max(password_Constraints.maxLength)
    .regex(password_Constraints.patterns.lowercase)
    .regex(password_Constraints.patterns.uppercase)
    .regex(password_Constraints.patterns.digit)
    .regex(password_Constraints.patterns.specialCharacter);

export const userSummary = User_Response_Schema.pick({
    id: true,
    displayName: true,
    avatar: true,
});

export type Password = z.infer<typeof password>;
export type UserSummary = z.infer<typeof userSummary>;
