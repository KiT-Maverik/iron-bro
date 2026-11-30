import { z } from 'zod';

export const deleteProduct_ResponsePayload = z.void();

export type DeleteProduct_ResponsePayload = z.infer<typeof deleteProduct_ResponsePayload>;
