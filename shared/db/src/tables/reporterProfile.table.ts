import { inArray, sql } from 'drizzle-orm';
import { boolean, check, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { reporterProfileConstraints } from '../constants/reporterProfile.constraints.js';
import { Users_Table } from './user.table';

/** Optional contributor identity; never inferred from mere authentication. */
export const ReporterProfiles_Table = pgTable(
    'reporter_profiles',
    {
        userId: uuid('user_id')
            .primaryKey()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        /** Stable opaque public URL identifier, independent from the authentication user ID. */
        publicId: uuid('public_id').notNull().defaultRandom().unique(),
        firstName: text('first_name').notNull(),
        lastName: text('last_name').notNull(),
        /** Only an identifier is stored; the application constructs the official LinkedIn URL. */
        linkedinId: text('linkedin_id').notNull(),
        /** Reserved for a future GitHub profile field; arbitrary user-provided URLs are not stored. */
        githubUsername: text('github_username'),
        professionalBackground: text('professional_background', {
            enum: reporterProfileConstraints.professionalBackground.enum,
        }),
        engineeringExperience: text('engineering_experience', {
            enum: reporterProfileConstraints.engineeringExperience.enum,
        }),
        aiCodingExperience: text('ai_coding_experience', { enum: reporterProfileConstraints.aiCodingExperience.enum }),
        aiCodingAdoption: text('ai_coding_adoption', { enum: reporterProfileConstraints.aiCodingAdoption.enum }),
        showOnLeaderboard: boolean('show_on_leaderboard').notNull().default(false),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        check(
            'reporter_profiles_linkedin_id_valid',
            sql`${table.linkedinId} ~ '^[A-Za-z0-9][A-Za-z0-9-]{1,98}[A-Za-z0-9]$'`,
        ),
        check(
            'reporter_profiles_github_username_valid',
            sql`${table.githubUsername} IS NULL OR
                (${table.githubUsername} ~ '^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$'
                 AND ${table.githubUsername} NOT LIKE '%--%')`,
        ),
        check(
            'reporter_profiles_professional_background_valid',
            sql`${table.professionalBackground} IS NULL OR ${inArray(table.professionalBackground, [...reporterProfileConstraints.professionalBackground.enum]).inlineParams()}`,
        ),
        check(
            'reporter_profiles_engineering_experience_valid',
            sql`${table.engineeringExperience} IS NULL OR ${inArray(table.engineeringExperience, [...reporterProfileConstraints.engineeringExperience.enum]).inlineParams()}`,
        ),
        check(
            'reporter_profiles_ai_coding_experience_valid',
            sql`${table.aiCodingExperience} IS NULL OR ${inArray(table.aiCodingExperience, [...reporterProfileConstraints.aiCodingExperience.enum]).inlineParams()}`,
        ),
        check(
            'reporter_profiles_ai_coding_adoption_valid',
            sql`${table.aiCodingAdoption} IS NULL OR ${inArray(table.aiCodingAdoption, [...reporterProfileConstraints.aiCodingAdoption.enum]).inlineParams()}`,
        ),
    ],
);
export type ReporterProfile_Select = typeof ReporterProfiles_Table.$inferSelect;
export type ReporterProfile_Insert = typeof ReporterProfiles_Table.$inferInsert;
