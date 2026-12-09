import { McpSignal_Schema } from '@iron-bro/contracts/mcp';
import type { McpSignal } from '@iron-bro/contracts/mcp';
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
 * Missing issued revisions are integrity failures, not compatibility cases.
 */
export function projectIssuedSignalRevision(
    revision: IssuedRevision,
): McpSignal {
    if (
        !revision.signalRevisionId ||
        !revision.revisionNumber ||
        !revision.revisionPublishedAt ||
        !revision.revisionContent ||
        typeof revision.revisionContent !== 'object' ||
        Array.isArray(revision.revisionContent)
    )
        throw new McpHttpError(409, 'SIGNAL_REVISION_MISSING', 'Issued signal revision unavailable');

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
