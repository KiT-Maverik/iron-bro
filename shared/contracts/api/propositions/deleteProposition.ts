import { z } from 'zod';

export const deleteProposition_ResponsePayload = z.void();

export type DeleteProposition_ResponsePayload = z.infer<typeof deleteProposition_ResponsePayload>;
