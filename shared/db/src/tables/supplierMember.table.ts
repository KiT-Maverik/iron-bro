import { pgEnum, pgTable, uuid, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { supplierMemberConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

import { Suppliers_Table } from './supplier.table';
import { Users_Table } from './user.table';

export const supplierMemberRoleEnum = pgEnum('supplier_member_role', supplierMemberConstraints.role.enum);

export const supplierMemberStatusEnum = pgEnum('supplier_member_status', supplierMemberConstraints.status.enum);

export const SupplierMembers_Table = pgTable(
    'supplier_members',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        supplierId: uuid('supplier_id').notNull(),

        userId: uuid('user_id').notNull(),

        role: supplierMemberRoleEnum('role').notNull().default('MEMBER'),

        status: supplierMemberStatusEnum('status').notNull().default('ACTIVE'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'supplier_members_supplier_id_suppliers_id_fk',
            columns: [table.supplierId],
            foreignColumns: [Suppliers_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'supplier_members_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('supplier_members_supplier_user_unique_idx').on(table.supplierId, table.userId),

        index('supplier_members_supplier_id_idx').on(table.supplierId),

        index('supplier_members_user_id_idx').on(table.userId),

        index('supplier_members_status_idx').on(table.status),
    ],
);

export type SupplierMember_Select = typeof SupplierMembers_Table.$inferSelect;
export type SupplierMember_Insert = typeof SupplierMembers_Table.$inferInsert;
