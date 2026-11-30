import { pgEnum, pgTable, uuid, text, boolean, integer, timestamp, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { currencyConstraints, supplierBlankVariantConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

import { Suppliers_Table } from './supplier.table';
import { BlankVariants_Table } from './blankVariant.table';

export const supplierBlankVariantAvailabilityEnum = pgEnum(
    'supplier_blank_variant_availability',
    supplierBlankVariantConstraints.availabilityStatus.enum,
);

export const supplierBlankVariantCurrencyEnum = pgEnum('supplier_blank_variant_currency', currencyConstraints.currency.enum);

export const SupplierBlankVariants_Table = pgTable(
    'supplier_blank_variants',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        supplierId: uuid('supplier_id').notNull(),

        blankVariantId: uuid('blank_variant_id').notNull(),

        supplierSku: text('supplier_sku').notNull(),

        externalId: text('external_id'),

        active: boolean('active').notNull().default(true),

        costMinor: integer('cost_minor').notNull(),

        currency: supplierBlankVariantCurrencyEnum('currency').notNull(),

        stockQuantity: integer('stock_quantity'),

        availabilityStatus: supplierBlankVariantAvailabilityEnum('availability_status').notNull().default('UNKNOWN'),

        inventoryPolicy: text('inventory_policy'),

        productionDaysMin: integer('production_days_min'),

        productionDaysMax: integer('production_days_max'),

        lastSyncedAt: timestamp('last_synced_at'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'supplier_blank_variants_supplier_id_suppliers_id_fk',
            columns: [table.supplierId],
            foreignColumns: [Suppliers_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'supplier_blank_variants_blank_variant_id_blank_variants_id_fk',
            columns: [table.blankVariantId],
            foreignColumns: [BlankVariants_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('supplier_blank_variants_supplier_variant_unique_idx').on(
            table.supplierId,
            table.blankVariantId,
        ),

        uniqueIndex('supplier_blank_variants_supplier_sku_unique_idx').on(table.supplierId, table.supplierSku),

        index('supplier_blank_variants_supplier_id_idx').on(table.supplierId),

        index('supplier_blank_variants_blank_variant_id_idx').on(table.blankVariantId),

        index('supplier_blank_variants_active_idx').on(table.active),

        index('supplier_blank_variants_availability_status_idx').on(table.availabilityStatus),
    ],
);

export type SupplierBlankVariant_Select = typeof SupplierBlankVariants_Table.$inferSelect;
export type SupplierBlankVariant_Insert = typeof SupplierBlankVariants_Table.$inferInsert;
