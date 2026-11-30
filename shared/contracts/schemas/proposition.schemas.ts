import { z } from 'zod';

import { logger, id } from '@common';

const propositionId = z.object({
    id,
    excluded: z.boolean(),
});

export const propositionStatus = z.enum(['draft', 'pending', 'declined', 'returned', 'accepted']);

export const proposition = logger.extend({
    id,
    offer: id,
    author: id,
    pages: z.array(propositionId),
    arts: z.array(propositionId),
    products: z.array(propositionId),
    status: propositionStatus,
});

export type Proposition = z.infer<typeof proposition>;
