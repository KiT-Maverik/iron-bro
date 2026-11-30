import { pgTable, uuid, doublePrecision, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Products_Table } from './product.table';
import { Arts_Table } from './art.table';
import { BlankSlots_Table } from './blankSlot.table';

export const ProductArtPlacements_Table = pgTable(
    'product_art_placements',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        productId: uuid('product_id').notNull(),

        artId: uuid('art_id').notNull(),

        slotId: uuid('slot_id').notNull(),

        x: doublePrecision('x').notNull(),

        y: doublePrecision('y').notNull(),

        width: doublePrecision('width').notNull(),

        height: doublePrecision('height').notNull(),

        rotationDeg: doublePrecision('rotation_deg').notNull().default(0),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'product_art_placements_product_id_products_id_fk',
            columns: [table.productId],
            foreignColumns: [Products_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'product_art_placements_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'product_art_placements_slot_id_blank_slots_id_fk',
            columns: [table.slotId],
            foreignColumns: [BlankSlots_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('product_art_placements_product_slot_unique_idx').on(table.productId, table.slotId),

        index('product_art_placements_product_id_idx').on(table.productId),

        index('product_art_placements_art_id_idx').on(table.artId),

        index('product_art_placements_slot_id_idx').on(table.slotId),

        index('product_art_placements_art_slot_idx').on(table.artId, table.slotId),
    ],
);

export type ProductArtPlacement_Select = typeof ProductArtPlacements_Table.$inferSelect;
export type ProductArtPlacement_Insert = typeof ProductArtPlacements_Table.$inferInsert;
