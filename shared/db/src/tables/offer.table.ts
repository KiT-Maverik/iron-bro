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
    index,
    check,
} from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Artists_Table } from './artist.table';
import { Publishers_Table } from './publisher.table';
import { Arts_Table } from './art.table';
import { Sites_Table } from './site.table';

/**
 * An Offer is a public negotiation template, not a finalized agreement.
 *
 * Exactly one side publishes it:
 * - Artist Offer  -> `artistId + artId` are set.
 * - Publisher Offer -> `publisherId + siteId` are set.
 *
 * The Offer describes the space of values that a responding Proposition may choose.
 * Numeric terms use nullable min/max bounds instead of a separate negotiation mode:
 * - min = NULL, max = NULL -> OPEN;
 * - only one bound set      -> one-sided constraint;
 * - min === max             -> fixed / non-negotiable value;
 * - min < max               -> allowed range.
 *
 * Nullable boolean / enum-like terms follow the same idea: NULL means OPEN, while
 * a concrete value means that the term is fixed by the Offer. A Proposition must
 * resolve these constraints into concrete Contract values before it can be accepted.
 */
export const Offers_Table = pgTable(
    'offers',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        artistId: uuid('artist_id'),

        publisherId: uuid('publisher_id'),

        artId: uuid('art_id'),

        siteId: uuid('site_id'),

        title: text('title').notNull(),

        description: text('description').notNull(),

        published: boolean('published').notNull().default(false),

        currency: text('currency'),

        artistRewardPercentMin: doublePrecision('artist_reward_percent_min'),

        artistRewardPercentMax: doublePrecision('artist_reward_percent_max'),

        artistFeePerSaleMinorMin: integer('artist_fee_per_sale_minor_min'),

        artistFeePerSaleMinorMax: integer('artist_fee_per_sale_minor_max'),

        publisherRewardPercentMin: doublePrecision('publisher_reward_percent_min'),

        publisherRewardPercentMax: doublePrecision('publisher_reward_percent_max'),

        publisherFeePerSaleMinorMin: integer('publisher_fee_per_sale_minor_min'),

        publisherFeePerSaleMinorMax: integer('publisher_fee_per_sale_minor_max'),

        validFromMin: timestamp('valid_from_min'),

        validFromMax: timestamp('valid_from_max'),

        validToMin: timestamp('valid_to_min'),

        validToMax: timestamp('valid_to_max'),

        exclusive: boolean('exclusive'),

        publisherRepublishing: boolean('publisher_republishing'),

        publisherEditSeoPagesAfterSigning: boolean('publisher_edit_seo_pages_after_signing'),

        artistApprovalPolicy: text('artist_approval_policy'),

        publisherApprovalPolicy: text('publisher_approval_policy'),

        artistCanTerminateEarly: boolean('artist_can_terminate_early'),

        artistCanRequestTermination: boolean('artist_can_request_termination'),

        publisherCanTerminateEarly: boolean('publisher_can_terminate_early'),

        publisherCanRequestTermination: boolean('publisher_can_request_termination'),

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
            name: 'offers_artist_id_artists_id_fk',
            columns: [table.artistId],
            foreignColumns: [Artists_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'offers_publisher_id_publishers_id_fk',
            columns: [table.publisherId],
            foreignColumns: [Publishers_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'offers_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'offers_site_id_sites_id_fk',
            columns: [table.siteId],
            foreignColumns: [Sites_Table.id],
        }).onDelete('cascade'),

        check(
            'offers_single_owner_side_check',
            sql`(
                ${table.artistId} is not null
                and ${table.artId} is not null
                and ${table.publisherId} is null
                and ${table.siteId} is null
            ) or (
                ${table.publisherId} is not null
                and ${table.siteId} is not null
                and ${table.artistId} is null
                and ${table.artId} is null
            )`,
        ),

        check(
            'offers_artist_reward_percent_min_check',
            sql`${table.artistRewardPercentMin} is null or (${table.artistRewardPercentMin} >= 0 and ${table.artistRewardPercentMin} <= 100)`,
        ),

        check(
            'offers_artist_reward_percent_max_check',
            sql`${table.artistRewardPercentMax} is null or (${table.artistRewardPercentMax} >= 0 and ${table.artistRewardPercentMax} <= 100)`,
        ),

        check(
            'offers_artist_reward_percent_range_check',
            sql`${table.artistRewardPercentMin} is null or ${table.artistRewardPercentMax} is null or ${table.artistRewardPercentMin} <= ${table.artistRewardPercentMax}`,
        ),

        check(
            'offers_publisher_reward_percent_min_check',
            sql`${table.publisherRewardPercentMin} is null or (${table.publisherRewardPercentMin} >= 0 and ${table.publisherRewardPercentMin} <= 100)`,
        ),

        check(
            'offers_publisher_reward_percent_max_check',
            sql`${table.publisherRewardPercentMax} is null or (${table.publisherRewardPercentMax} >= 0 and ${table.publisherRewardPercentMax} <= 100)`,
        ),

        check(
            'offers_publisher_reward_percent_range_check',
            sql`${table.publisherRewardPercentMin} is null or ${table.publisherRewardPercentMax} is null or ${table.publisherRewardPercentMin} <= ${table.publisherRewardPercentMax}`,
        ),

        check(
            'offers_artist_fee_per_sale_min_check',
            sql`${table.artistFeePerSaleMinorMin} is null or ${table.artistFeePerSaleMinorMin} >= 0`,
        ),

        check(
            'offers_artist_fee_per_sale_max_check',
            sql`${table.artistFeePerSaleMinorMax} is null or ${table.artistFeePerSaleMinorMax} >= 0`,
        ),

        check(
            'offers_artist_fee_per_sale_range_check',
            sql`${table.artistFeePerSaleMinorMin} is null or ${table.artistFeePerSaleMinorMax} is null or ${table.artistFeePerSaleMinorMin} <= ${table.artistFeePerSaleMinorMax}`,
        ),

        check(
            'offers_publisher_fee_per_sale_min_check',
            sql`${table.publisherFeePerSaleMinorMin} is null or ${table.publisherFeePerSaleMinorMin} >= 0`,
        ),

        check(
            'offers_publisher_fee_per_sale_max_check',
            sql`${table.publisherFeePerSaleMinorMax} is null or ${table.publisherFeePerSaleMinorMax} >= 0`,
        ),

        check(
            'offers_publisher_fee_per_sale_range_check',
            sql`${table.publisherFeePerSaleMinorMin} is null or ${table.publisherFeePerSaleMinorMax} is null or ${table.publisherFeePerSaleMinorMin} <= ${table.publisherFeePerSaleMinorMax}`,
        ),

        check(
            'offers_valid_from_range_check',
            sql`${table.validFromMin} is null or ${table.validFromMax} is null or ${table.validFromMin} <= ${table.validFromMax}`,
        ),

        check(
            'offers_valid_to_range_check',
            sql`${table.validToMin} is null or ${table.validToMax} is null or ${table.validToMin} <= ${table.validToMax}`,
        ),

        check(
            'offers_fee_currency_check',
            sql`(
                ${table.artistFeePerSaleMinorMin} is null
                and ${table.artistFeePerSaleMinorMax} is null
                and ${table.publisherFeePerSaleMinorMin} is null
                and ${table.publisherFeePerSaleMinorMax} is null
            ) or ${table.currency} is not null`,
        ),

        index('offers_artist_id_idx').on(table.artistId),

        index('offers_publisher_id_idx').on(table.publisherId),

        index('offers_art_id_idx').on(table.artId),

        index('offers_site_id_idx').on(table.siteId),

        index('offers_published_idx').on(table.published),
    ],
);

export type Offer_Select = typeof Offers_Table.$inferSelect;
export type Offer_Insert = typeof Offers_Table.$inferInsert;
