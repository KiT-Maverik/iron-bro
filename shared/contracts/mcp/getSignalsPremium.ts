import { z } from 'zod';

import { McpSignalDelivery_Schema, McpSignalQuery_Schema } from './common';

export const GetSignalsPremium_Input_Schema = McpSignalQuery_Schema.describe(
    'Request Iron Bro review signals using exactly one required category as the primary topic filter, optional architectureStyles for architectural applicability, and projectContext for technologies, with a valid paid subscription. The server authenticates the user and checks entitlement; never pass subscription status or user ID from the agent.',
);

export const GetSignalsPremium_Output_Schema = McpSignalDelivery_Schema.safeExtend({
    isPremium: z.literal(true).describe(
        'Always true when the server has verified the paid entitlement for this delivery. Reports remain voluntary.',
    ),
}).describe(
    'Successful premium signal delivery; no report is required to request more premium signals. Voluntary reporting helps the catalog improve.',
);

export type GetSignalsPremium_Input = z.input<typeof GetSignalsPremium_Input_Schema>;
export type GetSignalsPremium_Output = z.output<typeof GetSignalsPremium_Output_Schema>;
