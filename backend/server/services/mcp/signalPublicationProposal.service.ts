import { createHash } from 'node:crypto';
import { and, eq, gte, sql } from 'drizzle-orm';
import {
    Publications_Table,
    ReporterProfiles_Table,
    SignalProposalPublications_Table,
    SignalProposals_Table,
    SignalPublicationProposals_Table,
    SignalPublications_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { PublicationInput_Schema, type PublicationInput } from '@iron-bro/db/safe';
import { ProposeSignalPublication_Input_Schema, type ProposeSignalPublication_Output } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { containsLikelyCredential } from './platformFeedback.utils.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MAX_PER_HOUR = 10;

function sourceIdentity(source: PublicationInput) {
    return source.url
        ? JSON.stringify([source.type, new URL(source.url).href])
        : JSON.stringify([
              source.type,
              source.title,
              source.year ?? null,
              source.publisher ?? null,
              source.authors ?? null,
          ]);
}
function sourceMatches(a: PublicationInput, b: PublicationInput) {
    if (a.type !== b.type) return false;
    if (a.url || b.url) return Boolean(a.url && b.url && new URL(a.url).href === new URL(b.url).href);
    return a.title === b.title && (a.year ?? null) === (b.year ?? null);
}
function publicationSlug(source: PublicationInput) {
    return 'submitted-' + createHash('sha256').update(sourceIdentity(source)).digest('hex');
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
    const publication = PublicationInput_Schema.parse(input.publication);
    const normalized: PublicationInput = {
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
                .select({ publication: Publications_Table })
                .from(SignalPublications_Table)
                .innerJoin(Publications_Table, eq(SignalPublications_Table.publicationId, Publications_Table.id))
                .where(eq(SignalPublications_Table.signalId, input.signalId));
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
                .select({ publication: Publications_Table })
                .from(SignalProposalPublications_Table)
                .innerJoin(
                    Publications_Table,
                    eq(SignalProposalPublications_Table.publicationId, Publications_Table.id),
                )
                .where(eq(SignalProposalPublications_Table.proposalId, input.signalProposalId!));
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
            const source = PublicationInput_Schema.parse(proposal.publication);
            const slug = publicationSlug(source);
            await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${slug}, 0))`);
            const [existing] = source.url
                ? await tx
                      .select()
                      .from(Publications_Table)
                      .where(
                          and(
                              eq(Publications_Table.type, source.type),
                              eq(Publications_Table.url, new URL(source.url).href),
                          ),
                      )
                      .for('update')
                      .limit(1)
                : await tx
                      .select()
                      .from(Publications_Table)
                      .where(eq(Publications_Table.slug, slug))
                      .for('update')
                      .limit(1);
            if (
                existing &&
                (existing.type !== source.type ||
                    existing.title !== source.title ||
                    (source.url && existing.url !== new URL(source.url).href))
            ) {
                throw new McpHttpError(
                    409,
                    'PUBLICATION_CONFLICT',
                    'Existing publication identity has incompatible metadata',
                );
            }
            if (existing) {
                for (const field of ['year', 'publisher', 'authors'] as const) {
                    if (
                        source[field] != null &&
                        existing[field] != null &&
                        JSON.stringify(source[field]) !== JSON.stringify(existing[field])
                    ) {
                        throw new McpHttpError(
                            409,
                            'PUBLICATION_CONFLICT',
                            'Existing publication has different edition metadata',
                        );
                    }
                }
            }
            let publicationId = existing?.id;
            if (existing) {
                if (
                    (existing.year == null && source.year != null) ||
                    (existing.publisher == null && source.publisher != null) ||
                    (existing.authors == null && source.authors != null)
                ) {
                    await tx
                        .update(Publications_Table)
                        .set({
                            year: existing.year ?? source.year ?? null,
                            publisher: existing.publisher ?? source.publisher ?? null,
                            authors: existing.authors ?? source.authors ?? null,
                        })
                        .where(eq(Publications_Table.id, existing.id));
                }
            } else {
                const [created] = await tx
                    .insert(Publications_Table)
                    .values({
                        slug,
                        type: source.type,
                        title: source.title,
                        url: source.url ?? null,
                        year: source.year ?? null,
                        publisher: source.publisher ?? null,
                        authors: source.authors ?? null,
                    })
                    .onConflictDoNothing()
                    .returning({ id: Publications_Table.id });
                if (!created)
                    throw new McpHttpError(
                        409,
                        'PUBLICATION_CONFLICT',
                        'Publication identity collision requires editorial resolution',
                    );
                publicationId = created.id;
            }
            if (!publicationId) throw new Error('Could not resolve publication');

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
                        .insert(SignalProposalPublications_Table)
                        .values({ proposalId: proposal.signalProposalId, publicationId })
                        .onConflictDoNothing();
                } else {
                    signalId = target.approvedSignalId;
                }
            }
            if (signalId) {
                await tx.insert(SignalPublications_Table).values({ signalId, publicationId }).onConflictDoNothing();
            }
        }

        await tx
            .update(SignalPublicationProposals_Table)
            .set({ status: decision, reviewedAt: new Date() })
            .where(eq(SignalPublicationProposals_Table.id, id));
        return { publicationProposalId: id, status: decision };
    });
}
