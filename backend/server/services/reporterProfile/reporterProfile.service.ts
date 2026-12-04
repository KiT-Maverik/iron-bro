import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { ReporterProfiles_Table, Users_Table } from '@iron-bro/db/restricted';
import { SignalReporter_Schema } from '@iron-bro/db/safe';
import {
    ReporterProfileApi_UpdateRequest_Schema,
} from '@iron-bro/contracts/api';
import type { ReporterProfileApi_Response, ReporterProfileApi_GetResponse } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

const profileColumns = {
    firstName: ReporterProfiles_Table.firstName,
    lastName: ReporterProfiles_Table.lastName,
    linkedinId: ReporterProfiles_Table.linkedinId,
    showOnLeaderboard: ReporterProfiles_Table.showOnLeaderboard,
} as const;

// JSON-Schema-compatible tool inputs are validated more strictly again at this persistence boundary.
const Profile_Validation_Schema = SignalReporter_Schema.extend({
    showOnLeaderboard: z.boolean(),
}).strict();
const ProfilePatch_Validation_Schema = Profile_Validation_Schema.partial().refine(
    (value) => Object.keys(value).length > 0,
    'Supply at least one field to update',
);

const ensureUser = async (userId: string) => {
    const [user] = await db.select({ id: Users_Table.id }).from(Users_Table).where(eq(Users_Table.id, userId)).limit(1);
    if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'Account is not provisioned');
};

// A lightweight existence check for add_signal opt-in; get_signals checks within its own transaction.
export async function getReporterProfilePresence(userId: string): Promise<boolean> {
    const [row] = await db
        .select({ userId: ReporterProfiles_Table.userId })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return Boolean(row);
}

export async function getOwnReporterProfile(userId: string): Promise<ReporterProfileApi_GetResponse> {
    await ensureUser(userId);
    const [profile] = await db
        .select(profileColumns)
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return ({ exists: Boolean(profile), profile: profile ?? null } satisfies ReporterProfileApi_GetResponse);
}

export async function createOwnReporterProfile(raw: unknown, userId: string): Promise<ReporterProfileApi_Response> {
    const data = Profile_Validation_Schema.parse(raw);
    await ensureUser(userId);
    const [created] = await db
        .insert(ReporterProfiles_Table)
        .values({ userId, ...data })
        .onConflictDoNothing()
        .returning(profileColumns);
    if (!created)
        throw new McpHttpError(409, 'REPORTER_PROFILE_EXISTS', 'A reporter profile already exists; update it instead');
    return (created satisfies ReporterProfileApi_Response);
}

export async function updateOwnReporterProfile(raw: unknown, userId: string): Promise<ReporterProfileApi_Response> {
    const wire = ReporterProfileApi_UpdateRequest_Schema.parse(raw);
    const data = ProfilePatch_Validation_Schema.parse(wire);
    await ensureUser(userId);
    const [updated] = await db
        .update(ReporterProfiles_Table)
        .set(data)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .returning(profileColumns);
    if (!updated) throw new McpHttpError(404, 'REPORTER_PROFILE_NOT_FOUND', 'Create a reporter profile first');
    return (updated satisfies ReporterProfileApi_Response);
}
