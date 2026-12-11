import { z } from 'zod';
import { GetSignal_Input_Schema, GetSignal_Output_Schema } from '../api/signals/getSignal';

/** Read-only catalog lookup, not a review delivery. */
export const GetSignalMcp_Input_Schema = GetSignal_Input_Schema.safeExtend({
    id: GetSignal_Input_Schema.shape.id.describe(
        'Published signal UUID, lower-case editorial slug, or category/index code such as AIE-001 (also AIE-1).',
    ),
}).describe('Read one published signal without starting a review.');

export const GetSignalMcp_Output_Schema = z
    .object({
        signal: GetSignal_Output_Schema.describe(
            'Published signal, including context and privacy-gated public statistics; not an issued check.',
        ),
    })
    .strict()
    .describe('One currently published signal identified by UUID, slug or code.');

export type GetSignalMcp_Input = z.input<typeof GetSignalMcp_Input_Schema>;
export type GetSignalMcp_Output = z.output<typeof GetSignalMcp_Output_Schema>;
