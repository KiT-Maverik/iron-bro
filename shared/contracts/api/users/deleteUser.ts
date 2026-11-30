import { z } from 'zod';

export const deleteUser_ResponsePayload = z.void();

export type DeleteUser_ResponsePayload = z.infer<typeof deleteUser_ResponsePayload>;
