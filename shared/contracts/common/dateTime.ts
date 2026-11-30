import { z } from 'zod';

export const dateTime = z.union([z.iso.datetime({ local: true }), z.iso.datetime({ offset: true })]);

export type DateTime = z.infer<typeof dateTime>;
