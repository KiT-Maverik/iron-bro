import { boolean, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';

/** Optional contributor identity; never inferred from mere authentication. */
export const ReporterProfiles_Table = pgTable('reporter_profiles', {
    userId: uuid('user_id').primaryKey().references(() => Users_Table.id, { onDelete: 'cascade' }),
    /** Stable opaque public URL identifier, independent from the authentication user ID. */
    publicId: uuid('public_id').notNull().defaultRandom().unique(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    linkedinUrl: text('linkedin_url').notNull(),
    showOnLeaderboard: boolean('show_on_leaderboard').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});
export type ReporterProfile_Select = typeof ReporterProfiles_Table.$inferSelect;
export type ReporterProfile_Insert = typeof ReporterProfiles_Table.$inferInsert;
