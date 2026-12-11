export { signalCategoryLabels } from '@iron-bro/db/safe';
import { z } from 'zod';
import { Signal_Select_Schema } from '@iron-bro/db/safe';
import { McpSignal_Schema } from '../../mcp/common';

/** Only the explicit public signal fields; never expose persistence metadata. */
export const PublicSignal_Schema = McpSignal_Schema.safeExtend({
    slug: Signal_Select_Schema.shape.slug,
    description: Signal_Select_Schema.shape.description,
});

export type PublicSignal = z.infer<typeof PublicSignal_Schema>;

export const PublicSignalSummary_Schema = PublicSignal_Schema.pick({
    id: true,
    slug: true,
    index: true,
    code: true,
    name: true,
    summary: true,
    source: true,
    category: true,
    areas: true,
    architectureStyles: true,
    languages: true,
    frameworks: true,
});

/** Canonical signal ID boundary, reused by detail and statistics routes. */
export const SignalId_Input_Schema = z
    .object({
        id: z.uuid(),
    })
    .strict();
