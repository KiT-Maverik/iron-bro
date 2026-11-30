import type { z } from 'zod';

import { User_Request_Schema } from '@art/db/safe';

import { User_GenericResponsePayload } from '@generics';

export const updateUser_RequestPayload = User_Request_Schema.omit({ id: true });

export type UpdateUser_RequestPayload = z.infer<typeof updateUser_RequestPayload>;

export const updateUser_ResponsePayload = User_GenericResponsePayload;

export type UpdateUser_ResponsePayload = z.infer<typeof updateUser_ResponsePayload>;
