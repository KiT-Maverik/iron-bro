import { z } from 'zod';

export const deleteOffer_ResponsePayload = z.void();

export type DeleteOffer_ResponsePayload = z.infer<typeof deleteOffer_ResponsePayload>;
