import { pgTable, uuid, text, foreignKey, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Suppliers_Table } from './supplier.table';

export const SupplierNotes_Table = pgTable(
    'supplier_notes',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        supplierId: uuid('supplier_id').notNull(),

        message: text('message').notNull(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'supplier_notes_supplier_id_suppliers_id_fk',
            columns: [table.supplierId],
            foreignColumns: [Suppliers_Table.id],
        }).onDelete('cascade'),

        index('supplier_notes_supplier_id_idx').on(table.supplierId),
    ],
);

export type SupplierNote_Select = typeof SupplierNotes_Table.$inferSelect;
export type SupplierNote_Insert = typeof SupplierNotes_Table.$inferInsert;
