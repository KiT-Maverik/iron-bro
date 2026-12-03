import { z } from 'zod';

import { McpSignalDelivery_Schema, McpSignalQuery_Schema, McpIdempotencyKey_Schema } from './common';

export const GetSignals_Input_Schema = McpSignalQuery_Schema.safeExtend({
    idempotencyKey: McpIdempotencyKey_Schema,
}).describe(
    'Get relevant, context-dependent AI-generated-code review signals for a free Iron Bro review. Select a category, an area, or a setId from get_sets (or any intersection), optional architectureStyles for project architecture, and projectContext for technologies. A match is not an automatic instruction to refactor. Free requests are blocked until the previous delivery is reported. No source code, credentials or repository names are required.',
);

export const GetSignals_Output_Schema = McpSignalDelivery_Schema.safeExtend({
    isPremium: z
        .literal(false)
        .describe(
            'Always false for this free signal delivery. The user must report the delivered checks (or explicitly withhold them) before another free request.',
        ),
}).describe(
    'Successful free signal delivery with exact totalMatches, hasMore and nextCursor. Continue with the same filters and nextCursor only after reporting this delivery; REPORT_REQUIRED errors describe unfinished checks.',
);

export type GetSignals_Input = z.input<typeof GetSignals_Input_Schema>;
export type GetSignals_Output = z.output<typeof GetSignals_Output_Schema>;
