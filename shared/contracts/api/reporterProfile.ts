import { z } from 'zod';
import { SignalReporter_Schema } from '@iron-bro/db/safe';
import {
    ReporterProfile_Agent_Schema,
    CreateReporterProfile_Input_Schema,
    UpdateReporterProfile_Input_Schema,
    GetReporterProfile_Output_Schema,
} from '../mcp/reporterProfile';

/** The internal agent transport must never accept or return human-only PII. */
export const ReporterProfileApi_Response_Schema = ReporterProfile_Agent_Schema;
export const ReporterProfileApi_GetResponse_Schema = GetReporterProfile_Output_Schema;
export const ReporterProfileApi_CreateRequest_Schema = CreateReporterProfile_Input_Schema;
export const ReporterProfileApi_UpdateRequest_Schema = UpdateReporterProfile_Input_Schema;
export type ReporterProfileApi_CreateRequest = z.input<typeof ReporterProfileApi_CreateRequest_Schema>;
export type ReporterProfileApi_UpdateRequest = z.input<typeof ReporterProfileApi_UpdateRequest_Schema>;
export type ReporterProfileApi_Response = z.output<typeof ReporterProfileApi_Response_Schema>;
export type ReporterProfileApi_GetResponse = z.output<typeof ReporterProfileApi_GetResponse_Schema>;

/**
 * OWNER ONLY: available with a real browser-session bearer, never through
 * MCP credentials, internal service tokens, or the public reporter API.
 * Display name and persona role convey no trust or authorization status.
 */
const webFields = {
    displayName: ReporterProfile_Agent_Schema.shape.displayName,
    identityType: ReporterProfile_Agent_Schema.shape.identityType,
    firstName: SignalReporter_Schema.shape.firstName.nullable(),
    lastName: SignalReporter_Schema.shape.lastName.nullable(),
    linkedinId: SignalReporter_Schema.shape.linkedinId.nullable(),
    showOnLeaderboard: z.boolean(),
};
export const WebReporterProfile_Schema = z
    .object({
        ...webFields,
        hasPersonalIdentity: z.boolean().describe('Server-derived from persisted names/LinkedIn, never user-selected.'),
        sensitiveFieldsRedacted: z
            .boolean()
            .optional()
            .describe('Personal fields are masked until independent interactive owner step-up.'),
        hasAcknowledgedIdentityRisk: z.boolean(),
    })
    .strict();

const webWrite = z
    .object({
        displayName: webFields.displayName.optional(),
        identityType: webFields.identityType.optional(),
        firstName: webFields.firstName.optional(),
        lastName: webFields.lastName.optional(),
        linkedinId: webFields.linkedinId.optional(),
        showOnLeaderboard: webFields.showOnLeaderboard.optional(),
        consentToPersonalAttribution: z
            .literal(true)
            .optional()
            .describe(
                'Specific acknowledgement: revealing personal identity can make historical and future findings attributable to you or an employer. No additional features are unlocked.',
            ),
    })
    .strict();
export const WebReporterProfile_CreateRequest_Schema = webWrite;
export const WebReporterProfile_UpdateRequest_Schema = webWrite.refine(
    (value) => Object.keys(value).some((key) => key !== 'consentToPersonalAttribution'),
    'Supply at least one profile field',
);
export const WebReporterProfile_GetResponse_Schema = z
    .object({
        exists: z.boolean(),
        profile: WebReporterProfile_Schema.nullable(),
    })
    .strict();

export type WebReporterProfile_CreateRequest = z.input<typeof WebReporterProfile_CreateRequest_Schema>;
export type WebReporterProfile_UpdateRequest = z.input<typeof WebReporterProfile_UpdateRequest_Schema>;
export type WebReporterProfile_Response = z.output<typeof WebReporterProfile_Schema>;
export type WebReporterProfile_GetResponse = z.output<typeof WebReporterProfile_GetResponse_Schema>;
