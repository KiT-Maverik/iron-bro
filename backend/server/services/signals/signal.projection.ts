import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Signals_Table } from '@iron-bro/db/restricted';
import { McpSignal_Schema } from '@iron-bro/contracts/mcp';
import { supportingPublicationsProjection } from './supportingPublications.projection.js';
import { consentedSignalReporterPersona } from './reporterAttribution.projection.js';

/** Explicit public columns: never expose raw persistence rows or review sessions. */
export const signalPublicProjection = {
    id: Signals_Table.id,
    slug: Signals_Table.slug,
    index: Signals_Table.index,
    code: sql<string>`${Signals_Table.category} || '-' || lpad(${Signals_Table.index}::text, greatest(length(${Signals_Table.index}::text), 3), '0')`,
    name: Signals_Table.name,
    summary: Signals_Table.summary,
    source: Signals_Table.source,
    category: Signals_Table.category,
    areas: Signals_Table.areas,
    architectureStyles: Signals_Table.architectureStyles,
    languages: Signals_Table.languages,
    frameworks: Signals_Table.frameworks,
    runtimes: Signals_Table.runtimes,
    ecosystems: Signals_Table.ecosystems,
    tools: Signals_Table.tools,
    agentEnvironments: Signals_Table.agentEnvironments,
    description: Signals_Table.description,
    // Current public revision metadata belongs to the catalog detail DTO,
    // not to the frozen review-membership selection or lifetime score.
    signalRevisionId: Signals_Table.publishedRevisionId,
    signalRevisionNumber: sql<number | null>`(
        SELECT sr.revision_number FROM signal_revisions sr
        WHERE sr.id = ${Signals_Table.publishedRevisionId}
    )`,
    signalRevisionPublishedAt: sql<string | null>`(
        SELECT to_char(sr.published_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
        FROM signal_revisions sr WHERE sr.id = ${Signals_Table.publishedRevisionId}
    )`,
    problem: Signals_Table.problem,
    consequences: Signals_Table.consequences,
    detection: Signals_Table.detection,
    recommendations: Signals_Table.recommendations,
    exceptions: Signals_Table.exceptions,
    supportingPublications: supportingPublicationsProjection,
    reporterPersona: consentedSignalReporterPersona,
} as const;

export const signalSummaryProjection = {
    id: signalPublicProjection.id,
    slug: signalPublicProjection.slug,
    index: signalPublicProjection.index,
    code: signalPublicProjection.code,
    name: signalPublicProjection.name,
    summary: signalPublicProjection.summary,
    source: signalPublicProjection.source,
    category: signalPublicProjection.category,
    areas: signalPublicProjection.areas,
    architectureStyles: signalPublicProjection.architectureStyles,
    languages: signalPublicProjection.languages,
    frameworks: signalPublicProjection.frameworks,
} as const;

/** Validate nested persisted JSONB at the storage boundary, not a fresh response DTO. */
export function projectSignalNested<T extends { reporterPersona?: unknown; supportingPublications: unknown }>(
    signal: T,
) {
    if (Object.hasOwn(signal, 'reporter'))
        throw new z.ZodError([
            {
                code: 'unrecognized_keys',
                keys: ['reporter'],
                path: [],
                message: 'Retired reporter identity field cannot be published',
            },
        ]);
    return {
        ...signal,
        reporterPersona: McpSignal_Schema.shape.reporterPersona.parse(signal.reporterPersona),
        supportingPublications: McpSignal_Schema.shape.supportingPublications.parse(signal.supportingPublications),
    };
}
