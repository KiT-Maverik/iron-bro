import { z } from 'zod';

import { User_GenericResponsePayload } from '@generics';

export const listUsers_ResponsePayload = z.array(User_GenericResponsePayload);

export type ListUsers_ResponsePayload = z.infer<typeof listUsers_ResponsePayload>;
