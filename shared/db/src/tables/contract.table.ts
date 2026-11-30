import { sql } from 'drizzle-orm';
import {
    pgTable,
    uuid,
    text,
    boolean,
    integer,
    doublePrecision,
    timestamp,
    foreignKey,
    uniqueIndex,
    index,
    check,
} from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { contractConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

import { Offers_Table } from './offer.table';
import { Artists_Table } from './artist.table';
import { Publishers_Table } from './publisher.table';
import { Arts_Table } from './art.table';
import { Sites_Table } from './site.table';

const { refine } = refinementEngine(contractConstraints);

/**
 * A Contract is the durable, concrete snapshot produced when a Proposition is
 * accepted. It stores final values rather than Offer ranges or negotiation state.
 *
 * This table is the source of truth for publication rights: an ACTIVE Contract
 * for a concrete `siteId + artId` pair authorizes that Site to use that Art while
 * the contract remains within its validity and lifecycle rules.
 *
 * Proposition is intentionally not referenced because negotiation rows are
 * ephemeral and may be removed after resolution. `offerId` is retained only for
 * provenance; all terms required to interpret the agreement are snapshotted here
 * so later Offer edits cannot change an already signed Contract.
 */
export const Contracts_Table = pgTable(
    'contracts',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        offerId: uuid('offer_id').notNull(),

        artistId: uuid('artist_id').notNull(),

        publisherId: uuid('publisher_id').notNull(),

        artId: uuid('art_id').notNull(),

        siteId: uuid('site_id').notNull(),

        status: text('status').notNull().default('ACTIVE'),

        currency: text('currency'),

        artistRewardPercent: doublePrecision('artist_reward_percent'),

        artistFeePerSaleMinor: integer('artist_fee_per_sale_minor'),

        publisherRewardPercent: doublePrecision('publisher_reward_percent'),

        publisherFeePerSaleMinor: integer('publisher_fee_per_sale_minor'),

        validFrom: timestamp('valid_from'),

        validTo: timestamp('valid_to'),

        exclusive: boolean('exclusive').notNull().default(false),

        publisherRepublishing: boolean('publisher_republishing').notNull().default(false),

        publisherEditSeoPagesAfterSigning: boolean('publisher_edit_seo_pages_after_signing').notNull().default(false),

        artistApprovalPolicy: text('artist_approval_policy'),

        publisherApprovalPolicy: text('publisher_approval_policy'),

        artistCanTerminateEarly: boolean('artist_can_terminate_early').notNull().default(false),

        artistCanRequestTermination: boolean('artist_can_request_termination').notNull().default(false),

        publisherCanTerminateEarly: boolean('publisher_can_terminate_early').notNull().default(false),

        publisherCanRequestTermination: boolean('publisher_can_request_termination').notNull().default(false),

        artistFreezeTime: text('artist_freeze_time'),

        artistFreezeTimeDate: timestamp('artist_freeze_time_date'),

        publisherFreezeTime: text('publisher_freeze_time'),

        publisherFreezeTimeDate: timestamp('publisher_freeze_time_date'),

        artistMessage: text('artist_message'),

        publisherMessage: text('publisher_message'),

        signedAt: timestamp('signed_at').notNull().defaultNow(),

        terminatedAt: timestamp('terminated_at'),

        ...logger,
    },

    (table) => [
        ...refine.db(table),

        foreignKey({
            name: 'contracts_offer_id_offers_id_fk',
            columns: [table.offerId],
            foreignColumns: [Offers_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'contracts_artist_id_artists_id_fk',
            columns: [table.artistId],
            foreignColumns: [Artists_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'contracts_publisher_id_publishers_id_fk',
            columns: [table.publisherId],
            foreignColumns: [Publishers_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'contracts_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'contracts_site_id_sites_id_fk',
            columns: [table.siteId],
            foreignColumns: [Sites_Table.id],
        }).onDelete('restrict'),

        check(
            'contracts_artist_reward_percent_check',
            sql`${table.artistRewardPercent} is null or (${table.artistRewardPercent} >= 0 and ${table.artistRewardPercent} <= 100)`,
        ),

        check(
            'contracts_publisher_reward_percent_check',
            sql`${table.publisherRewardPercent} is null or (${table.publisherRewardPercent} >= 0 and ${table.publisherRewardPercent} <= 100)`,
        ),

        check(
            'contracts_artist_fee_per_sale_check',
            sql`${table.artistFeePerSaleMinor} is null or ${table.artistFeePerSaleMinor} >= 0`,
        ),

        check(
            'contracts_publisher_fee_per_sale_check',
            sql`${table.publisherFeePerSaleMinor} is null or ${table.publisherFeePerSaleMinor} >= 0`,
        ),

        check(
            'contracts_validity_check',
            sql`${table.validFrom} is null or ${table.validTo} is null or ${table.validFrom} <= ${table.validTo}`,
        ),

        check(
            'contracts_fee_currency_check',
            sql`(${table.artistFeePerSaleMinor} is null and ${table.publisherFeePerSaleMinor} is null) or ${table.currency} is not null`,
        ),

        uniqueIndex('contracts_active_site_art_unique_idx')
            .on(table.siteId, table.artId)
            .where(sql`${table.status} = 'ACTIVE' and ${table.terminatedAt} is null`),

        index('contracts_offer_id_idx').on(table.offerId),

        index('contracts_artist_id_idx').on(table.artistId),

        index('contracts_publisher_id_idx').on(table.publisherId),

        index('contracts_art_id_idx').on(table.artId),

        index('contracts_site_id_idx').on(table.siteId),

        index('contracts_status_idx').on(table.status),

        index('contracts_site_art_idx').on(table.siteId, table.artId),
    ],
);

export type Contract_Select = typeof Contracts_Table.$inferSelect;
export type Contract_Insert = typeof Contracts_Table.$inferInsert;

