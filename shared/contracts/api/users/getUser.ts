import type { z } from 'zod';

import { User_GenericResponsePayload } from '@generics';

export const getUser_ResponsePayload = User_GenericResponsePayload;

export type GetUser_ResponsePayload = z.infer<typeof getUser_ResponsePayload>;
