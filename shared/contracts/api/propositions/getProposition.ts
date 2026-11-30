import type { z } from 'zod';

import { Proposition_GenericResponsePayload } from '@generics';

export const getProposition_ResponsePayload = Proposition_GenericResponsePayload;

export type GetProposition_ResponsePayload = z.infer<typeof getProposition_ResponsePayload>;
