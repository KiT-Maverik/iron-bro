import { z } from 'zod';
import { McpSignal_Schema } from '../../mcp/common';

/** Read immutable public text by stable UUID + per-signal revision number. */
export const GetSignalRevision_Input_Schema = z
    .object({
        id: z.uuid(),
        revisionNumber: z.number().int().positive().max(2147483647),
    })
    .strict();

export const GetSignalRevision_Output_Schema = McpSignal_Schema.safeExtend({
    signalRevisionId: z.uuid(),
    signalRevisionNumber: z.number().int().positive(),
    signalRevisionPublishedAt: z.iso.datetime(),
    isCurrent: z.boolean(),
}).strict();

export type GetSignalRevision_Input = z.input<typeof GetSignalRevision_Input_Schema>;
export type GetSignalRevision_Output = z.output<typeof GetSignalRevision_Output_Schema>;
