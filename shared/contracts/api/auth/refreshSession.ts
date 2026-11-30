import { z } from 'zod';

import { refreshSessionResponse } from '@generics';

export const refreshSession_ResponsePayload = refreshSessionResponse;

export type RefreshSession_ResponsePayload = z.infer<typeof refreshSession_ResponsePayload>;
