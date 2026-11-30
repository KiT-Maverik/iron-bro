import { z } from 'zod';

export const deletePropositionNote_ResponsePayload = z.void();

export type DeletePropositionNote_ResponsePayload = z.infer<typeof deletePropositionNote_ResponsePayload>;
