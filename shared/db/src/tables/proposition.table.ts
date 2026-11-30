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

import { Offers_Table } from './offer.table';
import { Artists_Table } from './artist.table';
import { Publishers_Table } from './publisher.table';
import { Arts_Table } from './art.table';
import { Sites_Table } from './site.table';
import { Users_Table } from './user.table';

/**
 * A Proposition is one concrete candidate agreement created inside an Offer's
 * allowed negotiation space.
 *
 * Unlike Offer constraints, Proposition fields contain resolved values that can
 * be compared directly with another candidate or copied into a Contract. The
 * backend validates every value against the referenced Offer before accepting it.
 *
 * Each participant may have at most one PENDING Proposition for the same Offer.
 * Updating that row is enough for an active counter-offer because negotiation
 * history is intentionally not treated as durable business state. Once accepted,
 * the concrete values are snapshotted into Contract; stale Proposition rows may
 * then be declined, expired, or deleted according to cleanup policy.
 */
export const Propositions_Table = pgTable(
    'propositions',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        offerId: uuid('offer_id').notNull(),

        authorId: uuid('author_id').notNull(),

        artistId: uuid('artist_id').notNull(),

        publisherId: uuid('publisher_id').notNull(),

        artId: uuid('art_id').notNull(),

        siteId: uuid('site_id').notNull(),

        status: text('status').notNull().default('PENDING'),

        note: text('note'),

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

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'propositions_offer_id_offers_id_fk',
            columns: [table.offerId],
            foreignColumns: [Offers_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'propositions_author_id_users_id_fk',
            columns: [table.authorId],
            foreignColumns: [Users_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'propositions_artist_id_artists_id_fk',
            columns: [table.artistId],
            foreignColumns: [Artists_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'propositions_publisher_id_publishers_id_fk',
            columns: [table.publisherId],
            foreignColumns: [Publishers_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'propositions_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'propositions_site_id_sites_id_fk',
            columns: [table.siteId],
            foreignColumns: [Sites_Table.id],
        }).onDelete('restrict'),

        check(
            'propositions_artist_reward_percent_check',
            sql`${table.artistRewardPercent} is null or (${table.artistRewardPercent} >= 0 and ${table.artistRewardPercent} <= 100)`,
        ),

        check(
            'propositions_publisher_reward_percent_check',
            sql`${table.publisherRewardPercent} is null or (${table.publisherRewardPercent} >= 0 and ${table.publisherRewardPercent} <= 100)`,
        ),

        check(
            'propositions_artist_fee_per_sale_check',
            sql`${table.artistFeePerSaleMinor} is null or ${table.artistFeePerSaleMinor} >= 0`,
        ),

        check(
            'propositions_publisher_fee_per_sale_check',
            sql`${table.publisherFeePerSaleMinor} is null or ${table.publisherFeePerSaleMinor} >= 0`,
        ),

        check(
            'propositions_validity_check',
            sql`${table.validFrom} is null or ${table.validTo} is null or ${table.validFrom} <= ${table.validTo}`,
        ),

        check(
            'propositions_fee_currency_check',
            sql`(${table.artistFeePerSaleMinor} is null and ${table.publisherFeePerSaleMinor} is null) or ${table.currency} is not null`,
        ),

        uniqueIndex('propositions_offer_author_pending_unique_idx')
            .on(table.offerId, table.authorId)
            .where(sql`${table.status} = 'PENDING'`),

        index('propositions_offer_id_idx').on(table.offerId),

        index('propositions_author_id_idx').on(table.authorId),

        index('propositions_artist_id_idx').on(table.artistId),

        index('propositions_publisher_id_idx').on(table.publisherId),

        index('propositions_art_id_idx').on(table.artId),

        index('propositions_site_id_idx').on(table.siteId),

        index('propositions_status_idx').on(table.status),
    ],
);

export type Proposition_Select = typeof Propositions_Table.$inferSelect;
export type Proposition_Insert = typeof Propositions_Table.$inferInsert;
