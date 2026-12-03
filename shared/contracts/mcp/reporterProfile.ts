import { z } from 'zod';
import { McpReporter_Schema } from './common';

/** Public fields only; the user's internal ID is resolved by trusted authentication. */
export const ReporterProfile_Public_Schema = McpReporter_Schema.safeExtend({
    showOnLeaderboard: z
        .boolean()
        .describe('Explicit choice whether this profile can appear on public Top Reporters listings.'),
}).describe('Self-reported contributor profile; a LinkedIn identifier is not proof of verified identity.');

export const GetReporterProfile_Input_Schema = z
    .object({})
    .strict()
    .describe('Read my own reporter profile, if present.');
export const GetReporterProfile_Output_Schema = z
    .object({
        exists: z.boolean().describe('Whether the authenticated account has a reporter profile.'),
        profile: ReporterProfile_Public_Schema.nullable().describe(
            'Profile fields when present; null otherwise. No account identifier.',
        ),
    })
    .strict()
    .describe('Own contributor profile or an explicit absence.');

export const CreateReporterProfile_Input_Schema = ReporterProfile_Public_Schema.describe(
    'Create my reporter profile after explicit permission to store the supplied personal data and leaderboard visibility preference.',
);
export const CreateReporterProfile_Output_Schema = ReporterProfile_Public_Schema.describe(
    'Successfully created profile; contains no account identifier.',
);

export const UpdateReporterProfile_Input_Schema = ReporterProfile_Public_Schema.partial()
    .strict()
    .refine((fields) => Object.keys(fields).length > 0, 'At least one profile field must be provided');

export type GetReporterProfile_Output = z.output<typeof GetReporterProfile_Output_Schema>;
export type CreateReporterProfile_Input = z.input<typeof CreateReporterProfile_Input_Schema>;
