import type { z } from 'zod';

import { User_Request_Schema } from '@art/db/safe';

import { User_GenericResponsePayload } from '@generics';

export const createUser_RequestPayload = User_Request_Schema.omit({ id: true });

export type CreateUser_RequestPayload = z.infer<typeof createUser_RequestPayload>;

export const createUser_ResponsePayload = User_GenericResponsePayload;

export type CreateUser_ResponsePayload = z.infer<typeof createUser_ResponsePayload>;
