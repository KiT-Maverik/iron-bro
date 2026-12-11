import { and, eq } from 'drizzle-orm';
import { ReviewChecks_Table, SignalRevisions_Table } from '@iron-bro/db/restricted';
import { signalCategoryCodeValues } from '@iron-bro/db/safe';
import type { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { effectiveRequiresHumanApproval } from './securityReportPolicy.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
const knownCategories = new Set<string>(signalCategoryCodeValues);

/**
 * One authoritative check-level classification for reporting AND human grants.
 * The catalog's mutable published revision is not evidence of what was issued.
 * Historical NULL revision categories are unverified: always require the human
 * safeguard and never treat them as confirmed SEC withholding exemptions.
 */
export async function resolveIssuedSafeguardChecks(
    tx: Transaction,
    requestId: string,
    overrides: ReadonlyMap<string, boolean>,
) {
    const rows = await tx
        .select({
            signalId: ReviewChecks_Table.signalId,
            checkStatus: ReviewChecks_Table.checkStatus,
            revisionId: ReviewChecks_Table.signalRevisionId,
            revisionSignalId: SignalRevisions_Table.signalId,
            content: SignalRevisions_Table.content,
        })
        .from(ReviewChecks_Table)
        .leftJoin(
            SignalRevisions_Table,
            and(
                eq(ReviewChecks_Table.signalRevisionId, SignalRevisions_Table.id),
                eq(ReviewChecks_Table.signalId, SignalRevisions_Table.signalId),
            ),
        )
        .where(eq(ReviewChecks_Table.signalDeliveryId, requestId));

    return rows.map(({ signalId, checkStatus, revisionId, revisionSignalId, content }) => {
        if (revisionId === null) {
            return {
                signalId,
                checkStatus,
                category: 'UNKNOWN',
                name: 'Historical signal (revision unknown)',
                summary: 'The original issued content and category were not recorded. Human approval is required.',
                requiresHumanApproval: true,
            };
        }
        if (revisionSignalId !== signalId || !content || typeof content !== 'object' || Array.isArray(content)) {
            throw new McpHttpError(
                409,
                'SIGNAL_REVISION_MISSING',
                'Issued signal revision cannot be verified; check the revision migration before retrying',
            );
        }
        const { id, category, name, summary } = content;
        if (
            id !== signalId ||
            typeof category !== 'string' ||
            !knownCategories.has(category) ||
            typeof name !== 'string' ||
            !name.trim() ||
            typeof summary !== 'string' ||
            !summary.trim()
        ) {
            throw new McpHttpError(
                500,
                'SIGNAL_REVISION_CORRUPTED',
                'Issued signal revision metadata is invalid; contact the Iron Bro maintainer',
            );
        }
        return {
            signalId,
            checkStatus,
            category,
            name,
            summary,
            requiresHumanApproval: effectiveRequiresHumanApproval(category, overrides),
        };
    });
}
