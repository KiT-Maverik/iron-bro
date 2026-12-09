import { McpSignal_Schema } from '@iron-bro/contracts/mcp';
import type { McpSignal } from '@iron-bro/contracts/mcp';
import { projectSignalNested } from '../signals/signal.projection.js';
import { McpHttpError } from './mcp.errors.js';

type IssuedRevision = {
    signalRevisionId: string | null;
    revisionNumber: number | null;
    revisionPublishedAt: Date | null;
    revisionContent: unknown;
};

/**
 * A persisted revision is the only authoritative content for an issued check.
 * No caller should reconstruct issued text from the mutable signals catalog.
 * Pre-migration checks explicitly report unknown revision metadata rather
 * than lying about their historical content.
 */
export function projectIssuedSignalRevision(
    revision: IssuedRevision,
    live: { reporter: unknown; reporterPersona?: unknown; supportingPublications: unknown },
): McpSignal {
    if (revision.signalRevisionId) {
        if (
            !revision.revisionNumber ||
            !revision.revisionPublishedAt ||
            !revision.revisionContent ||
            typeof revision.revisionContent !== 'object' ||
            Array.isArray(revision.revisionContent)
        ) {
            throw new McpHttpError(
                409,
                'SIGNAL_REVISION_MISSING',
                'Issued signal revision is unavailable; retry after checking the revision migration',
            );
        }
        const parsed = McpSignal_Schema.safeParse({
            ...revision.revisionContent,
            signalRevisionId: revision.signalRevisionId,
            signalRevisionNumber: revision.revisionNumber,
            signalRevisionPublishedAt: revision.revisionPublishedAt.toISOString(),
        });
        if (!parsed.success)
            throw new McpHttpError(
                500,
                'SIGNAL_REVISION_CORRUPTED',
                'Stored signal revision cannot be decoded; contact the Iron Bro maintainer',
            );
        return parsed.data;
    }
    // This path is for historical checks only. Their original content was
    // never stored: show live catalog text, clearly marked UNKNOWN attribution.
    return McpSignal_Schema.parse({
        ...projectSignalNested(live),
        signalRevisionId: null,
        signalRevisionNumber: null,
        signalRevisionPublishedAt: null,
    });
}
