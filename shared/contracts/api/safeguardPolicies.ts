import { z } from 'zod';
import { signalCategoryCodeValues } from '@iron-bro/db/safe';

/** Owner-only browser API, not an MCP tool. User ID is the Iron Bro principal. */
export const WebSafeguardPolicy_UpdateRequest_Schema = z
    .object({
        category: z.enum(signalCategoryCodeValues),
        requireHumanApproval: z.boolean(),
        /** Optimistic concurrency prevents a stale settings tab from overwriting another change. */
        expectedRequireHumanApproval: z.boolean(),
    })
    .strict();

/** One owner-authorized, atomic update of every changed category. */
export const WebSafeguardPolicies_BatchUpdateRequest_Schema = z
    .object({
        updates: z
            .array(WebSafeguardPolicy_UpdateRequest_Schema)
            .min(1)
            .max(signalCategoryCodeValues.length)
            .refine(
                (updates) => new Set(updates.map((update) => update.category)).size === updates.length,
                'Duplicate safeguard category',
            )
            .refine(
                (updates) => updates.every((update) =>
                    update.requireHumanApproval !== update.expectedRequireHumanApproval),
                'Each safeguard update must change its previous value',
            ),
    })
    .strict();

export const WebSafeguardPolicy_Schema = z
    .object({
        category: z.enum(signalCategoryCodeValues),
        label: z.string(),
        defaultRequireHumanApproval: z.boolean(),
        requireHumanApproval: z.boolean(),
        /** Null means that the stable backend default is in force. */
        override: z.boolean().nullable(),
    })
    .strict();

export const WebSafeguardPolicies_Response_Schema = z
    .object({
        ironbroId: z.uuid(),
        policies: z.array(WebSafeguardPolicy_Schema),
    })
    .strict();

export type WebSafeguardPolicy_UpdateRequest = z.input<typeof WebSafeguardPolicy_UpdateRequest_Schema>;
export type WebSafeguardPolicies_BatchUpdateRequest = z.input<typeof WebSafeguardPolicies_BatchUpdateRequest_Schema>;
export type WebSafeguardPolicies_Response = z.output<typeof WebSafeguardPolicies_Response_Schema>;
