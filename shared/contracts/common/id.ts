import { z } from 'zod';

export const id = z.uuid();

export type Id = z.infer<typeof id>;
