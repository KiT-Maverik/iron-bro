import { z } from 'zod';
import { ReporterPersona_Schema } from './reporterPersona';

/**
 * Agent-visible fields only. A reporter persona is NOT a verified human identity,
 * employment credential, consent to publish review results or permission to
 * attribute future signal proposals.
 */
export const ReporterProfile_Agent_Schema = ReporterPersona_Schema;
/** Compatibility alias; deliberately never includes human-only fields. */
export const ReporterProfile_Public_Schema = ReporterProfile_Agent_Schema;

export const GetReporterProfile_Input_Schema = z
    .object({})
    .strict()
    .describe('Read my own pseudonymous reporter persona.');
export const GetReporterProfile_Output_Schema = z
    .object({
        exists: z.boolean().describe('Whether the current account has a reporter persona.'),
        profile: ReporterProfile_Agent_Schema.nullable().describe(
            'Public pseudonym and self-declared role; never legal name, LinkedIn or user ID.',
        ),
    })
    .strict()
    .describe('Reporter persona belonging to the authenticated MCP account, or absence.');

/** An empty request receives a randomly generated, non-identifying pseudonym. */
export const CreateReporterProfile_Input_Schema = z
    .object({
        displayName: ReporterPersona_Schema.shape.displayName
            .optional()
            .describe('Optional public pseudonym; the backend generates a safe one when omitted.'),
        identityType: ReporterPersona_Schema.shape.identityType
            .optional()
            .describe('Optional self-declared human/agent role label; not verified identity.'),
    })
    .strict()
    .describe('Create an optional public pseudonym and self-declared role. Never provide legal names or LinkedIn.');
export const CreateReporterProfile_Output_Schema = ReporterProfile_Agent_Schema;
export const UpdateReporterProfile_Input_Schema = ReporterPersona_Schema.partial().refine(
    (fields) => Object.keys(fields).length > 0,
    'At least one persona field must be provided',
);

export type GetReporterProfile_Output = z.output<typeof GetReporterProfile_Output_Schema>;
export type CreateReporterProfile_Input = z.input<typeof CreateReporterProfile_Input_Schema>;
