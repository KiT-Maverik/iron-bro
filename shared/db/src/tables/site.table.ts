import { pgTable, uuid, text, timestamp, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { siteConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

import { Publishers_Table } from './publisher.table';

const { refine } = refinementEngine(siteConstraints);

/**
 * A Site is a publisher-owned tenant resolved by the incoming request hostname.
 *
 * The domain is stored as a normalized hostname only (for example, `example.com`),
 * without protocol, path, or trailing slash. The application uses it to resolve
 * which Site should serve a request after the publisher points DNS to the platform.
 *
 * A Site does not store the list of Arts it may display. Publication rights are
 * derived from active Contracts for a concrete `siteId + artId` pair, keeping the
 * Site itself independent from negotiation and contract lifecycle state.
 */
export const Sites_Table = pgTable(
    'sites',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        publisherId: uuid('publisher_id').notNull(),

        name: text('name').notNull(),

        domain: text('domain').notNull(),

        status: text('status').notNull().default('PENDING_VERIFICATION'),

        verifiedAt: timestamp('verified_at'),

        ...logger,
    },

    (table) => [
        ...refine.db(table),

        foreignKey({
            name: 'sites_publisher_id_publishers_id_fk',
            columns: [table.publisherId],
            foreignColumns: [Publishers_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('sites_domain_unique_idx').on(table.domain),

        index('sites_publisher_id_idx').on(table.publisherId),

        index('sites_status_idx').on(table.status),
    ],
);

export type Site_Select = typeof Sites_Table.$inferSelect;
export type Site_Insert = typeof Sites_Table.$inferInsert;
