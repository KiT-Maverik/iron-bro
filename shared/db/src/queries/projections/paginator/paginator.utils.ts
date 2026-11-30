import { sql } from 'drizzle-orm';

import type { ObjectAsSQL } from '@db-types/safe';
import type { EntitiesQty_Projection } from '@projections/safe';

export const entitiesQty_Projection = {
    entitiesQty: sql<number>`
        CAST(
            COUNT(*) OVER ()
            AS INTEGER
        )
    `,
} satisfies ObjectAsSQL<EntitiesQty_Projection>;
