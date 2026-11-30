import { z } from 'zod';

export const deleteArt_ResponsePayload = z.void();

export type DeleteArt_ResponsePayload = z.infer<typeof deleteArt_ResponsePayload>;
