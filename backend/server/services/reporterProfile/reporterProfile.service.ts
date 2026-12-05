import { randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { ReporterProfiles_Table, Users_Table } from '@iron-bro/db/restricted';
import {
    ReporterProfileApi_CreateRequest_Schema,
    ReporterProfileApi_UpdateRequest_Schema,
    WebReporterProfile_CreateRequest_Schema,
    WebReporterProfile_UpdateRequest_Schema,
    WebReporterProfile_Schema,
} from '@iron-bro/contracts/api';
import type {
    ReporterProfileApi_Response,
    ReporterProfileApi_GetResponse,
    WebReporterProfile_GetResponse,
    WebReporterProfile_Response,
} from '@iron-bro/contracts/api';
import { ReporterPersona_Validation_Schema } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

const agentColumns = {
    displayName: ReporterProfiles_Table.displayName,
    identityType: ReporterProfiles_Table.identityType,
} as const;
const ownerColumns = {
    ...agentColumns,
    firstName: ReporterProfiles_Table.firstName,
    lastName: ReporterProfiles_Table.lastName,
    linkedinId: ReporterProfiles_Table.linkedinId,
    showOnLeaderboard: ReporterProfiles_Table.showOnLeaderboard,
    personalIdentityConsentAt: ReporterProfiles_Table.personalIdentityConsentAt,
    updatedAt: ReporterProfiles_Table.updatedAt,
} as const;
type OwnerRow = {
    displayName: string;
    identityType: 'meatbag' | 'iron-bro';
    firstName: string | null;
    lastName: string | null;
    linkedinId: string | null;
    showOnLeaderboard: boolean;
    personalIdentityConsentAt: Date | null;
};

const hasIdentity = (row: Pick<OwnerRow, 'firstName' | 'lastName' | 'linkedinId'>): boolean =>
    Boolean(row.firstName || row.lastName || row.linkedinId);

const toOwnerResponse = (row: OwnerRow, sensitiveVerified = false): WebReporterProfile_Response =>
    WebReporterProfile_Schema.parse({
        displayName: row.displayName,
        identityType: row.identityType,
        firstName: sensitiveVerified ? row.firstName : null,
        lastName: sensitiveVerified ? row.lastName : null,
        linkedinId: sensitiveVerified ? row.linkedinId : null,
        sensitiveFieldsRedacted: !sensitiveVerified && hasIdentity(row),
        showOnLeaderboard: row.showOnLeaderboard,
        hasPersonalIdentity: hasIdentity(row),
        hasAcknowledgedIdentityRisk: row.personalIdentityConsentAt !== null,
    });

const randomPseudonym = (type: 'meatbag' | 'iron-bro'): string =>
    `${type === 'meatbag' ? 'Meatbag' : 'Iron Bro'}-${randomBytes(4)
        .toString('hex')
        .replace(/[0-9a-f]/g, (hex) => 'abcdefghijklmnop'[parseInt(hex, 16)]!)}`;

const ensureUser = async (userId: string) => {
    const [user] = await db.select({ id: Users_Table.id }).from(Users_Table).where(eq(Users_Table.id, userId)).limit(1);
    if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'Account is not provisioned');
};

export async function getReporterProfilePresence(userId: string): Promise<boolean> {
    const [row] = await db
        .select({ userId: ReporterProfiles_Table.userId })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return Boolean(row);
}

/**
 * Privacy Guard integration point (child H): always derive exposure from the
 * persisted fields, NEVER from a caller-provided identityType/consent checkbox.
 */
export async function hasPersistedPersonalReporterIdentity(userId: string): Promise<boolean> {
    const [row] = await db
        .select({
            firstName: ReporterProfiles_Table.firstName,
            lastName: ReporterProfiles_Table.lastName,
            linkedinId: ReporterProfiles_Table.linkedinId,
        })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return row ? hasIdentity(row) : false;
}

/** MCP and x-ironbro-internal-key routes expose ONLY public persona fields. */
export async function getOwnReporterProfile(userId: string): Promise<ReporterProfileApi_GetResponse> {
    await ensureUser(userId);
    const [profile] = await db
        .select(agentColumns)
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return { exists: Boolean(profile), profile: profile ?? null };
}

export async function createOwnReporterProfile(raw: unknown, userId: string): Promise<ReporterProfileApi_Response> {
    const input = ReporterProfileApi_CreateRequest_Schema.parse(raw);
    const persona = ReporterPersona_Validation_Schema.parse({
        displayName: input.displayName ?? randomPseudonym(input.identityType ?? 'iron-bro'),
        identityType: input.identityType ?? 'iron-bro',
    });
    await ensureUser(userId);
    const [created] = await db
        .insert(ReporterProfiles_Table)
        .values({ userId, ...persona, showOnLeaderboard: false })
        .onConflictDoNothing()
        .returning(agentColumns);
    if (!created) throw new McpHttpError(409, 'REPORTER_PROFILE_EXISTS', 'A reporter profile already exists');
    return created;
}

/** Internal agent PATCH remains persona-only and strictly rejects human PII. */
export async function updateOwnReporterProfile(raw: unknown, userId: string): Promise<ReporterProfileApi_Response> {
    const patch = ReporterPersona_Validation_Schema.partial().parse(ReporterProfileApi_UpdateRequest_Schema.parse(raw));
    await ensureUser(userId);
    const [updated] = await db
        .update(ReporterProfiles_Table)
        .set(patch)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .returning(agentColumns);
    if (!updated) throw new McpHttpError(404, 'REPORTER_PROFILE_NOT_FOUND', 'Create a reporter profile first');
    return updated;
}

/** Only valid behind requireWebSession, never authenticateMcp. */
export async function getOwnReporterProfileWeb(
    userId: string,
    humanVerified = false,
): Promise<WebReporterProfile_GetResponse> {
    await ensureUser(userId);
    const [profile] = await db
        .select(ownerColumns)
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return { exists: Boolean(profile), profile: profile ? toOwnerResponse(profile, humanVerified) : null };
}

function acknowledgePersonalFields(
    desired: Pick<OwnerRow, 'firstName' | 'lastName' | 'linkedinId'>,
    provided: boolean | undefined,
): Date | null | undefined {
    if (!hasIdentity(desired)) return null;
    return provided ? new Date() : undefined;
}

export async function createOwnReporterProfileWeb(raw: unknown, userId: string): Promise<WebReporterProfile_Response> {
    const input = WebReporterProfile_CreateRequest_Schema.parse(raw);
    const identityType = input.identityType ?? 'meatbag';
    const persona = ReporterPersona_Validation_Schema.parse({
        displayName: input.displayName ?? randomPseudonym(identityType),
        identityType,
    });
    const personalFields = {
        firstName: input.firstName ?? null,
        lastName: input.lastName ?? null,
        linkedinId: input.linkedinId ?? null,
    };
    if (hasIdentity(personalFields) && input.consentToPersonalAttribution !== true)
        throw new McpHttpError(
            403,
            'IDENTITY_ACKNOWLEDGEMENT_REQUIRED',
            'Explicit personal attribution acknowledgement required',
        );
    await ensureUser(userId);
    const [created] = await db
        .insert(ReporterProfiles_Table)
        .values({
            userId,
            ...persona,
            ...personalFields,
            showOnLeaderboard: input.showOnLeaderboard ?? false,
            personalIdentityConsentAt:
                acknowledgePersonalFields(personalFields, input.consentToPersonalAttribution) ?? null,
        })
        .onConflictDoNothing()
        .returning(ownerColumns);
    if (!created) throw new McpHttpError(409, 'REPORTER_PROFILE_EXISTS', 'A reporter profile already exists');
    return toOwnerResponse(created, true);
}

export async function updateOwnReporterProfileWeb(
    raw: unknown,
    userId: string,
    verifiedIdentityVersion?: number,
): Promise<WebReporterProfile_Response> {
    const input = WebReporterProfile_UpdateRequest_Schema.parse(raw);
    await ensureUser(userId);
    // Row-level lock serializes acknowledgements with identity edits and visibility.
    return db.transaction(async (tx) => {
        const [current] = await tx
            .select(ownerColumns)
            .from(ReporterProfiles_Table)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .for('update')
            .limit(1);
        if (!current) throw new McpHttpError(404, 'REPORTER_PROFILE_NOT_FOUND', 'Create a reporter profile first');
        if (verifiedIdentityVersion !== undefined && current.updatedAt.getTime() !== verifiedIdentityVersion)
            throw new McpHttpError(409, 'HUMAN_STEP_UP_REQUIRED', 'Identity changed since reauthentication');

        const desired = {
            firstName: input.firstName === undefined ? current.firstName : input.firstName,
            lastName: input.lastName === undefined ? current.lastName : input.lastName,
            linkedinId: input.linkedinId === undefined ? current.linkedinId : input.linkedinId,
        };
        // Any non-null personal-field write must have an explicit acknowledgement
        // from this authenticated human request (old consent is insufficient).
        if (
            ['firstName', 'lastName', 'linkedinId'].some((key) => {
                const value = input[key as keyof typeof desired];
                return value !== undefined && value !== null && value !== current[key as keyof typeof desired];
            }) &&
            input.consentToPersonalAttribution !== true
        )
            throw new McpHttpError(
                403,
                'IDENTITY_ACKNOWLEDGEMENT_REQUIRED',
                'Explicit personal attribution acknowledgement required',
            );

        const identityAck = acknowledgePersonalFields(desired, input.consentToPersonalAttribution);
        const update = {
            ...(input.displayName === undefined ? {} : { displayName: input.displayName }),
            ...(input.identityType === undefined ? {} : { identityType: input.identityType }),
            ...(input.firstName === undefined ? {} : { firstName: input.firstName }),
            ...(input.lastName === undefined ? {} : { lastName: input.lastName }),
            ...(input.linkedinId === undefined ? {} : { linkedinId: input.linkedinId }),
            ...(input.showOnLeaderboard === undefined ? {} : { showOnLeaderboard: input.showOnLeaderboard }),
            ...(identityAck === undefined ? {} : { personalIdentityConsentAt: identityAck }),
        };
        const [saved] = await tx
            .update(ReporterProfiles_Table)
            .set(update)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .returning(ownerColumns);
        if (!saved) throw new McpHttpError(404, 'REPORTER_PROFILE_NOT_FOUND', 'Profile disappeared');
        return toOwnerResponse(saved, verifiedIdentityVersion !== undefined);
    });
}
