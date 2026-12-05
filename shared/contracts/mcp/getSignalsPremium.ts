import { z } from 'zod';
import { AppliedThresholds_Schema } from './thresholds';

import { McpSignalDelivery_Schema, McpSignalQuery_Schema, McpIdempotencyKey_Schema } from './common';

export const GetSignalsPremium_Input_Schema = McpSignalQuery_Schema.safeExtend({
    idempotencyKey: McpIdempotencyKey_Schema,
}).describe(
    'Request Iron Bro review signals using a category, area or setId (or their intersection) as the primary signal filter, optional architectureStyles for architectural applicability, and projectContext for technologies, with a valid paid subscription. The server authenticates the user and checks entitlement; never pass subscription status or user ID from the agent.',
);

export const GetSignalsPremium_Output_Schema = McpSignalDelivery_Schema.safeExtend({
    thresholds: AppliedThresholds_Schema.optional().describe(
        'Effective Premium owner policy; absent only on legacy persisted receipts.',
    ),
    isPremium: z
        .literal(true)
        .describe(
            'Always true when the server has verified the paid entitlement for this delivery. Reports remain voluntary.',
        ),
}).describe(
    'Successful premium delivery with exact totalMatches, hasMore and nextCursor for the same query filters. Premium can request the next page without reporting; voluntary reporting remains welcome.',
);

export type GetSignalsPremium_Input = z.input<typeof GetSignalsPremium_Input_Schema>;
export type GetSignalsPremium_Output = z.output<typeof GetSignalsPremium_Output_Schema>;
