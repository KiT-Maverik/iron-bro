import { uuid, timestamp } from 'drizzle-orm/pg-core';

import type { Logger, ObjectWithShape } from '@db-types/safe';

export const logger = {
    createdAt: timestamp('created_at').notNull().defaultNow(),

    createdById: uuid('created_by_id').notNull(),

    modifiedAt: timestamp('modified_at').notNull().defaultNow(),

    modifiedById: uuid('modified_by_id').notNull(),
} as const satisfies ObjectWithShape<Logger>;
