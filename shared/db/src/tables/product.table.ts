import { pgTable, pgEnum, uuid, text, foreignKey, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { productConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

const productTypeEnum = pgEnum('product_type', productConstraints.productType.enum);

const { refine } = refinementEngine(productConstraints);

export const Products_Table = pgTable(
    'products',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        blankVariantId: uuid('blank_variant_id').notNull(),

        title: text('title').notNull(),

        description: text('description').notNull(),

        productType: productTypeEnum('product_type').notNull(),

        ...logger,
    },

    (table) => [
        ...refine.db(table),

        index('products_blank_variant_id_idx').on(table.blankVariantId),

        index('products_product_type_idx').on(table.productType),
    ],
);

export type Product_Select = typeof Products_Table.$inferSelect;
export type Product_Insert = typeof Products_Table.$inferInsert;
