import { pgEnum, pgTable, uuid, text, index } from 'drizzle-orm/pg-core';

import { supplierConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

export const supplierStatusEnum = pgEnum('supplier_status', supplierConstraints.status.enum);

export const Suppliers_Table = pgTable(
    'suppliers',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        name: text('name').notNull(),

        status: supplierStatusEnum('status').notNull().default('ONBOARDING'),

        websiteUrl: text('website_url'),

        description: text('description').notNull().default(''),

        internalDescription: text('internal_description').notNull().default(''),

        ...logger,
    },

    (table) => [index('suppliers_status_idx').on(table.status)],
);

export type Supplier_Select = typeof Suppliers_Table.$inferSelect;
export type Supplier_Insert = typeof Suppliers_Table.$inferInsert;
