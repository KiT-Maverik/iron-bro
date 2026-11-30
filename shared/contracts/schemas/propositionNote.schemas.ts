import { z } from 'zod';

import { logger, id } from '@common';

export const propositionNote = logger.extend({
    id,
    propositionId: id,
    message: z.string().min(1),
});

export type PropositionNote = z.infer<typeof propositionNote>;
