import { pgEnum, pgTable, uuid, text, integer, doublePrecision, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { blankSlotConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

import { Blanks_Table } from './blank.table';

export const blankSlotTypeEnum = pgEnum('blank_slot_type', blankSlotConstraints.slotType.enum);

export const BlankSlots_Table = pgTable(
    'blank_slots',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        blankId: uuid('blank_id').notNull(),

        code: text('code').notNull(),

        name: text('name').notNull(),

        slotType: blankSlotTypeEnum('slot_type').notNull(),

        displayOrder: integer('display_order').notNull().default(0),

        viewBox: text('view_box').notNull(),

        boundaryPath: text('boundary_path').notNull(),

        safeAreaPath: text('safe_area_path').notNull(),

        bleedPath: text('bleed_path'),

        widthMm: doublePrecision('width_mm').notNull(),

        heightMm: doublePrecision('height_mm').notNull(),

        minWidthPx: integer('min_width_px').notNull(),

        minHeightPx: integer('min_height_px').notNull(),

        recommendedWidthPx: integer('recommended_width_px').notNull(),

        recommendedHeightPx: integer('recommended_height_px').notNull(),

        minDpi: integer('min_dpi').notNull(),

        recommendedDpi: integer('recommended_dpi').notNull(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'blank_slots_blank_id_blanks_id_fk',
            columns: [table.blankId],
            foreignColumns: [Blanks_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('blank_slots_blank_code_unique_idx').on(table.blankId, table.code),

        uniqueIndex('blank_slots_blank_name_unique_idx').on(table.blankId, table.name),

        index('blank_slots_blank_id_idx').on(table.blankId),

        index('blank_slots_slot_type_idx').on(table.slotType),

        index('blank_slots_display_order_idx').on(table.displayOrder),
    ],
);

export type BlankSlot_Select = typeof BlankSlots_Table.$inferSelect;
export type BlankSlot_Insert = typeof BlankSlots_Table.$inferInsert;
