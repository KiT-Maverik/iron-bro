import { Signal_Select_Schema } from '@iron-bro/db/safe';
import { McpSignal_Schema } from '../../mcp/common';

/** Only the explicit public signal fields; never expose persistence metadata. */
export const PublicSignal_Schema = McpSignal_Schema.safeExtend({
    description: Signal_Select_Schema.shape.description,
});

export const PublicSignalSummary_Schema = PublicSignal_Schema.pick({
    id: true,
    name: true,
    summary: true,
    source: true,
    categories: true,
    architectureStyles: true,
    languages: true,
    frameworks: true,
});
