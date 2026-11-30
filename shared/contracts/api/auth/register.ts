import { z } from 'zod';

import { User_Request_Schema } from '@art/db/safe';

import { authEmail, authResponse, password } from '@generics';

export const register_RequestPayload = User_Request_Schema.pick({
    displayName: true,
    email: true,
    avatar: true,
    coverImage: true,
}).extend({
    email: authEmail,
    password,
});

export type Register_RequestPayload = z.infer<typeof register_RequestPayload>;

export const register_ResponsePayload = authResponse;

export type Register_ResponsePayload = z.infer<typeof register_ResponsePayload>;
