import { z } from 'zod';
import type { ZodType } from 'zod';

import type { EntitiesQty_Projection } from '../types';

export const entitiesQty_ProjectionSchema = z.object({
    entitiesQty: z.number(),
}) satisfies ZodType<EntitiesQty_Projection>;
