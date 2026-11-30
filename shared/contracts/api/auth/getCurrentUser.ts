import type { z } from 'zod';

import { User_GenericResponsePayload } from '@generics';

export const getCurrentUser_ResponsePayload = User_GenericResponsePayload;

export type GetCurrentUser_ResponsePayload = z.infer<typeof getCurrentUser_ResponsePayload>;
