import { createHash } from 'node:crypto';
import { and, eq, gte, sql } from 'drizzle-orm';
import {
    Sources_Table,
    ReporterProfiles_Table,
    SignalProposalSources_Table,
    SignalProposals_Table,
    SignalPublicationProposals_Table,
    SignalSources_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { SourceInput_Schema, type SourceInput } from '@iron-bro/db/safe';
import { findOrCreateSource } from './sourceCatalog.service.js';
import { ProposeSignalPublication_Input_Schema, type ProposeSignalPublication_Output } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { containsLikelyCredential } from './platformFeedback.utils.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MAX_PER_HOUR = 10;

function sourceMatches(a: SourceInput, b: SourceInput) {
    if (a.type !== b.type) return false;
    if (a.url || b.url) return Boolean(a.url && b.url && new URL(a.url).href === new URL(b.url).href);
    return a.title === b.title;
}
function fingerprint(data: unknown) {
    return createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

/** Authenticated proposal only. No published data is changed until an editorial decision. */
export async function proposeSignalPublication(raw: unknown, userId: string): Promise<ProposeSignalPublication_Output> {
    const input = ProposeSignalPublication_Input_Schema.parse(raw);
    if (Boolean(input.signalId) === Boolean(input.signalProposalId)) {
        throw new McpHttpError(400, 'INVALID_TARGET', 'Provide exactly one of signalId and signalProposalId');
    }
    const publication = SourceInput_Schema.parse(input.publication);
    const normalized: SourceInput = {
        ...publication,
        ...(publication.url ? { url: new URL(publication.url).href } : {}),
    };
    const relevance = input.relevance.trim();
    const locator = input.locator?.trim() || null;
    if (containsLikelyCredential(relevance) || (locator && containsLikelyCredential(locator))) {
        throw new McpHttpError(400, 'SENSITIVE_CONTENT', 'Remove credentials and private data from the citation');
    }
    const hash = fingerprint({
        signalId: input.signalId ?? null,
        signalProposalId: input.signalProposalId ?? null,
        publication: normalized,
        relevance,
        locator,
        attributeToMyAccount: input.attributeToMyAccount,
    });

    return db.transaction(async (tx) => {
        const [user] = await tx
            .select({ id: Users_Table.id })
            .from(Users_Table)
            .where(eq(Users_Table.id, userId))
            .for('update');
        if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'Account is not provisioned');

        const [retry] = await tx
            .select({
                id: SignalPublicationProposals_Table.id,
                hash: SignalPublicationProposals_Table.payloadHash,
                status: SignalPublicationProposals_Table.status,
            })
            .from(SignalPublicationProposals_Table)
            .where(
                and(
                    eq(SignalPublicationProposals_Table.userId, userId),
                    eq(SignalPublicationProposals_Table.idempotencyKey, input.idempotencyKey),
                ),
            )
            .limit(1);
        if (retry) {
            if (retry.hash !== hash)
                throw new McpHttpError(409, 'IDEMPOTENCY_KEY_REUSED', 'Retry key belongs to a different citation');
            if (retry.status !== 'pending')
                throw new McpHttpError(409, 'PUBLICATION_PROPOSAL_REVIEWED', 'Citation was already reviewed');
            return { publicationProposalId: retry.id, status: 'pending' as const, deduplicated: true };
        }

        if (input.signalId) {
            const [signal] = await tx
                .select({ id: Signals_Table.id })
                .from(Signals_Table)
                .where(eq(Signals_Table.id, input.signalId))
                .limit(1);
            if (!signal) throw new McpHttpError(404, 'SIGNAL_NOT_FOUND', 'Published signal not found');
            const linked = await tx
                .select({ publication: Sources_Table })
                .from(SignalSources_Table)
                .innerJoin(Sources_Table, eq(SignalSources_Table.sourceId, Sources_Table.id))
                .where(eq(SignalSources_Table.signalId, input.signalId));
            if (linked.some((row) => sourceMatches(row.publication, normalized))) {
                throw new McpHttpError(
                    409,
                    'PUBLICATION_ALREADY_LINKED',
                    'This publication is already linked to the signal',
                );
            }
        } else {
            const [proposal] = await tx
                .select({ status: SignalProposals_Table.status })
                .from(SignalProposals_Table)
                .where(eq(SignalProposals_Table.id, input.signalProposalId!))
                .limit(1);
            if (!proposal || proposal.status !== 'pending') {
                throw new McpHttpError(404, 'SIGNAL_PROPOSAL_NOT_PENDING', 'Pending signal proposal not found');
            }
            const linked = await tx
                .select({ publication: Sources_Table })
                .from(SignalProposalSources_Table)
                .innerJoin(
                    Sources_Table,
                    eq(SignalProposalSources_Table.sourceId, Sources_Table.id),
                )
                .where(eq(SignalProposalSources_Table.proposalId, input.signalProposalId!));
            if (linked.some((row) => sourceMatches(row.publication, normalized))) {
                throw new McpHttpError(
                    409,
                    'PUBLICATION_ALREADY_LINKED',
                    'This publication is already linked to the proposal',
                );
            }
        }

        if (input.attributeToMyAccount) {
            const [profile] = await tx
                .select({ userId: ReporterProfiles_Table.userId })
                .from(ReporterProfiles_Table)
                .where(eq(ReporterProfiles_Table.userId, userId))
                .limit(1);
            if (!profile)
                throw new McpHttpError(
                    409,
                    'REPORTER_PROFILE_REQUIRED',
                    'Create a reporter profile before enabling attribution',
                );
        }

        const [duplicate] = await tx
            .select({ id: SignalPublicationProposals_Table.id })
            .from(SignalPublicationProposals_Table)
            .where(
                and(
                    eq(SignalPublicationProposals_Table.userId, userId),
                    eq(SignalPublicationProposals_Table.payloadHash, hash),
                    eq(SignalPublicationProposals_Table.status, 'pending'),
                    gte(SignalPublicationProposals_Table.createdAt, new Date(Date.now() - DAY)),
                ),
            )
            .limit(1);
        if (duplicate) return { publicationProposalId: duplicate.id, status: 'pending' as const, deduplicated: true };

        const [rate] = await tx
            .select({ count: sql<number>`count(*)::integer` })
            .from(SignalPublicationProposals_Table)
            .where(
                and(
                    eq(SignalPublicationProposals_Table.userId, userId),
                    gte(SignalPublicationProposals_Table.createdAt, new Date(Date.now() - HOUR)),
                ),
            );
        if ((rate?.count ?? 0) >= MAX_PER_HOUR) {
            throw new McpHttpError(429, 'CITATION_RATE_LIMITED', 'Citation proposal limit reached; try again later');
        }

        const [created] = await tx
            .insert(SignalPublicationProposals_Table)
            .values({
                userId,
                reporterProfileUserId: input.attributeToMyAccount ? userId : null,
                signalId: input.signalId ?? null,
                signalProposalId: input.signalProposalId ?? null,
                publication: normalized,
                relevance,
                locator,
                idempotencyKey: input.idempotencyKey,
                payloadHash: hash,
            })
            .returning({ id: SignalPublicationProposals_Table.id });
        if (!created) throw new Error('Citation proposal insertion returned no record');
        return { publicationProposalId: created.id, status: 'pending' as const, deduplicated: false };
    });
}

/**
 * Trusted operator entrypoint. Never register as an MCP or public HTTP route.
 * The join is created only after approval. Rejection never mutates catalog sources.
 */
export async function reviewSignalPublicationProposal(id: string, decision: 'approved' | 'rejected') {
    return db.transaction(async (tx) => {
        const [proposal] = await tx
            .select()
            .from(SignalPublicationProposals_Table)
            .where(eq(SignalPublicationProposals_Table.id, id))
            .for('update')
            .limit(1);
        if (!proposal) throw new McpHttpError(404, 'PUBLICATION_PROPOSAL_NOT_FOUND', 'Citation proposal not found');
        if (proposal.status !== 'pending')
            throw new McpHttpError(409, 'PUBLICATION_PROPOSAL_REVIEWED', 'Citation was already reviewed');

        if (decision === 'approved') {
            // Existing pending proposals may contain old extra metadata.
            const payload = proposal.publication;
            const sourceId = await findOrCreateSource(tx, {
                type: payload.type,
                title: payload.title,
                url: payload.url ?? null,
            });

            let signalId = proposal.signalId;
            if (proposal.signalProposalId) {
                const [target] = await tx
                    .select({
                        status: SignalProposals_Table.status,
                        approvedSignalId: SignalProposals_Table.approvedSignalId,
                    })
                    .from(SignalProposals_Table)
                    .where(eq(SignalProposals_Table.id, proposal.signalProposalId))
                    .for('update')
                    .limit(1);
                if (!target || target.status === 'rejected') {
                    throw new McpHttpError(409, 'TARGET_UNAVAILABLE', 'Target signal proposal is rejected or missing');
                }
                if (target.status === 'pending') {
                    await tx
                        .insert(SignalProposalSources_Table)
                        .values({ proposalId: proposal.signalProposalId, sourceId })
                        .onConflictDoNothing();
                } else {
                    signalId = target.approvedSignalId;
                }
            }
            if (signalId) {
                await tx.insert(SignalSources_Table).values({ signalId, sourceId }).onConflictDoNothing();
            }
        }

        await tx
            .update(SignalPublicationProposals_Table)
            .set({ status: decision, reviewedAt: new Date() })
            .where(eq(SignalPublicationProposals_Table.id, id));
        return { publicationProposalId: id, status: decision };
    });
}
