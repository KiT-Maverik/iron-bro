import { z } from 'zod';

import { logoutResponse } from '@generics';

export const logout_ResponsePayload = logoutResponse;

export type Logout_ResponsePayload = z.infer<typeof logout_ResponsePayload>;
