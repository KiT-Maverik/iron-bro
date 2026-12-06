import { eq, inArray, sql } from 'drizzle-orm';
import type { SignalDatabase } from '../shared/db/src/client.js';
import { Books_Table } from '../shared/db/src/tables/book.table.js';
import { Signals_Table } from '../shared/db/src/tables/signal.table.js';
import { Publications_Table } from '../shared/db/src/tables/publication.table.js';
import { SignalPublications_Table } from '../shared/db/src/tables/signalPublication.table.js';
import { PublicationSeed_Schema } from '../shared/db/src/schemas/publication.schema.js';
import { publicationSeeds } from './publications/index.js';
import { SignalSets_Table } from '../shared/db/src/tables/signalSet.table.js';
import { SignalSetMembers_Table } from '../shared/db/src/tables/signalSetMember.table.js';
import { signalSetScoreAverages } from '../shared/db/src/scoring/signalSetScoreAverages.js';
import { SIGNAL_SCORING_LOCK_NAMESPACE, SIGNAL_SCORING_LOCK_KEY } from '../shared/db/src/constants/signalScoring.js';
import { SignalAuthoring_Schema } from '../shared/db/src/schemas/signalAuthoring.schema.js';
import type { BookSeed, SignalSetSeed } from './types.js';
import { isSignalSetSlug, signalSetSlugs, type SignalSetSlug } from './signal-sets/index.js';
import { signalSetTypeBySlug } from './setTypeAssignments.js';

/**
 * Trusted, server-only catalog import library. Nothing here runs without an
 * explicit invocation on a database client; no HTTP/MCP route accepts seeds.
 */
export type CatalogTransaction = Parameters<Parameters<SignalDatabase['transaction']>[0]>[0];
export type ResolvedSignalSetIds = Readonly<Record<SignalSetSlug, string>>;

export function requireSetId(ids: ResolvedSignalSetIds, slug: SignalSetSlug): string {
    const id = ids[slug];
    if (
        !isSignalSetSlug(slug) ||
        !id ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
    ) {
        throw new Error(`Unresolved or invalid Signal Set UUID: ${slug}`);
    }
    return ids[slug];
}

export function validateSetMemberships(input: readonly string[]): SignalSetSlug[] {
    const slugs = [...new Set(input)];
    for (const slug of slugs) {
        if (!isSignalSetSlug(slug)) throw new Error(`Unknown Signal Set slug: ${slug}`);
    }
    return slugs as SignalSetSlug[];
}

/** No manually assigned identity or membership arrays may enter the importer. */
function validateSetSeed(input: SignalSetSeed, slug: SignalSetSlug): void {
    if (input.slug !== slug) throw new Error(`Signal Set slug mismatch: ${slug}`);
    if (Object.keys(input).some((key) => !['slug', 'name', 'description'].includes(key))) {
        throw new Error(`Unexpected generated/relationship field in Signal Set seed: ${slug}`);
    }
}

export type ReviewedSignalSeed = {
    readonly signal: unknown;
    readonly setSlugs: readonly string[];
    /** Source filename or document identifier for actionable duplicate-slug errors. */
    readonly sourcePath?: string;
};

/**
 * Batch identity is unique by authored slug, independent of the idempotent
 * upsert behavior across separate imports. Validate BEFORE the transaction:
 * otherwise a second source document silently overwrites content and links.
 */
/** Normalize only trusted historical catalog seeds; public authoring remains strictly recommendations-only. */
export function normalizeTrustedSignalSeed(raw: unknown): unknown {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
    const fields = raw as Record<string, unknown>;
    if (!Object.hasOwn(fields, 'remediation')) return raw;
    if (Object.hasOwn(fields, 'recommendations'))
        throw new Error('Ambiguous signal seed: both recommendations and remediation');
    const { remediation, ...rest } = fields;
    return { ...rest, recommendations: remediation };
}

export function validateReviewedSignalBatch(reviewedSignals: readonly ReviewedSignalSeed[]) {
    const seen = new Map<string, string>();
    return reviewedSignals.map((reviewed, index) => {
        const signal = SignalAuthoring_Schema.parse(normalizeTrustedSignalSeed(reviewed.signal));
        const source = reviewed.sourcePath?.trim() || `entry #${index + 1} (${signal.name})`;
        const previous = seen.get(signal.slug);
        if (previous) {
            throw new Error(
                `Duplicate published signal slug "${signal.slug}" within import batch: ${previous} and ${source}`,
            );
        }
        seen.set(signal.slug, source);
        return { signal, setSlugs: validateSetMemberships(reviewed.setSlugs) };
    });
}

/** One atomic import: set UUID resolution, books, published signals, memberships, aggregate. */
export async function importReviewedCatalog(
    db: SignalDatabase,
    reviewedSignals: readonly ReviewedSignalSeed[] = [],
    additionalPublications: readonly unknown[] = [],
): Promise<ResolvedSignalSetIds> {
    return (await importReviewedCatalogWithIds(db, reviewedSignals, additionalPublications)).setIds;
}

/** Return actual persisted IDs only after the catalog transaction commits. */
export async function importReviewedCatalogWithIds(
    db: SignalDatabase,
    reviewedSignals: readonly ReviewedSignalSeed[] = [],
    additionalPublications: readonly unknown[] = [],
): Promise<{ setIds: ResolvedSignalSetIds; signalIds: ReadonlyMap<string, string> }> {
    // Reject duplicate editorial identity before opening any SQL transaction.
    const uniqueReviewedSignals = validateReviewedSignalBatch(reviewedSignals);
    const sources = [...publicationSeeds, ...additionalPublications].map((raw) => PublicationSeed_Schema.parse(raw));
    const publicationSlugs = new Set<string>();
    const publicationUrlIdentities = new Map<string, string>();
    for (const source of sources) {
        if (publicationSlugs.has(source.slug)) throw new Error(`Duplicate publication slug in batch: ${source.slug}`);
        // submitted-<SHA256> is reserved for provisional user proposals; editorial
        // source slugs are durable references and must never claim this namespace.
        if (/^submitted-[a-f0-9]{64}$/.test(source.slug)) {
            throw new Error(`Reserved proposal publication slug cannot be imported: ${source.slug}`);
        }
        publicationSlugs.add(source.slug);
        if (source.url) {
            const identity = JSON.stringify([source.type, new URL(source.url).href]);
            const previous = publicationUrlIdentities.get(identity);
            if (previous && previous !== source.slug) {
                throw new Error(`Conflicting publication URL identity in batch: ${previous} and ${source.slug}`);
            }
            publicationUrlIdentities.set(identity, source.slug);
        }
    }
    // Read complete inventory before opening the transaction.
    const sets: SignalSetSeed[] = await Promise.all(
        signalSetSlugs.map(async (slug) => {
            const entry: { default: SignalSetSeed } = await import(`./signal-sets/${slug}.js`);
            validateSetSeed(entry.default, slug);
            return entry.default;
        }),
    );
    const bookSlugs = signalSetSlugs.filter(
        (slug) => !slug.startsWith('company-') && !slug.startsWith('source-') && slug !== 'unclebob-signals',
    );
    const books: BookSeed[] = await Promise.all(
        bookSlugs.map(async (slug) => {
            const entry: { default: BookSeed } = await import(`./books/${slug}.js`);
            if (entry.default.slug !== slug || entry.default.signalSetSlug !== slug) {
                throw new Error(`Book seed and set slug mismatch: ${slug}`);
            }
            const allowed = [
                'slug',
                'signalSetSlug',
                'title',
                'subtitle',
                'description',
                'authors',
                'authorDescription',
                'coverUrl',
                'url',
                'isbn',
                'publicationYear',
            ];
            if (Object.keys(entry.default).some((key) => !allowed.includes(key))) {
                throw new Error(`Book seed contains generated or unrecognized field: ${slug}`);
            }
            return entry.default;
        }),
    );
    return db.transaction(async (tx) => {
        // Serialize membership replacement with reports and historical rebuilds.
        // Acquire before locking any set rows to prevent inverted lock ordering.
        await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
        );
        const ids = Object.create(null) as Record<SignalSetSlug, string>;
        for (const set of sets) {
            const [stored] = await tx
                .insert(SignalSets_Table)
                .values({ ...set, type: signalSetTypeBySlug[set.slug] })
                .onConflictDoUpdate({
                    target: SignalSets_Table.slug,
                    set: { name: set.name, description: set.description ?? null, type: signalSetTypeBySlug[set.slug] },
                })
                .returning({ id: SignalSets_Table.id });
            if (!stored) throw new Error(`Could not resolve Signal Set: ${set.slug}`);
            ids[set.slug] = stored.id;
        }
        if (Object.keys(ids).length !== signalSetSlugs.length) throw new Error('Unresolved Signal Set registry');
        for (const book of books) {
            const { signalSetSlug, ...metadata } = book;
            const signalSetId = requireSetId(ids, signalSetSlug);
            await tx
                .insert(Books_Table)
                .values({ ...metadata, signalSetId })
                .onConflictDoUpdate({
                    target: Books_Table.slug,
                    set: { ...metadata, signalSetId },
                });
        }
        // Resolve publication editorial slugs to database-owned UUIDs before linking signals.
        for (const source of sources) {
            const metadata = {
                type: source.type,
                title: source.title,
                url: source.url ? new URL(source.url).href : null,
                year: source.year ?? null,
                publisher: source.publisher ?? null,
                authors: source.authors ?? null,
            };
            // The external proposal may have introduced this source first. Reuse its
            // database-owned UUID and promote its slug to the trusted editorial identity.
            const urlKey = metadata.url
                ? JSON.stringify([metadata.type, metadata.url])
                : JSON.stringify([metadata.type, metadata.title, metadata.year, metadata.publisher, metadata.authors]);
            await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${urlKey}, 0))`);
            const [sameUrl] = metadata.url
                ? await tx
                      .select()
                      .from(Publications_Table)
                      .where(
                          sql`${Publications_Table.type} = ${metadata.type}
                        AND ${Publications_Table.url} = ${metadata.url}`,
                      )
                      .for('update')
                      .limit(1)
                : [];
            const [sameSlug] = await tx
                .select()
                .from(Publications_Table)
                .where(eq(Publications_Table.slug, source.slug))
                .for('update')
                .limit(1);
            if (sameUrl && sameSlug && sameUrl.id !== sameSlug.id) {
                throw new Error(`Conflicting publication identity for slug: ${source.slug}`);
            }
            const stored = sameSlug ?? sameUrl;
            if (stored && stored.slug !== source.slug && !/^submitted-[a-f0-9]{64}$/.test(stored.slug)) {
                // A URL may resolve to an existing *editorial* source. That slug
                // is a stable authored lookup key, not an alias to be overwritten.
                // Only generated proposal slugs may be promoted automatically.
                throw new Error(
                    `Conflicting editorial publication slug for canonical URL: existing "${stored.slug}", incoming "${source.slug}"`,
                );
            }
            if (stored) {
                const incompatible = Object.entries(metadata).some(([key, value]) => {
                    const saved = stored[key as keyof typeof stored];
                    return saved != null && value != null && JSON.stringify(saved) !== JSON.stringify(value);
                });
                if (incompatible || stored.type !== metadata.type || stored.title !== metadata.title) {
                    throw new Error(`Conflicting publication identity for slug: ${source.slug}`);
                }
                // Keep richer metadata where a trusted source intentionally leaves it unspecified.
                await tx
                    .update(Publications_Table)
                    .set({
                        ...metadata,
                        // An omitted editorial URL is not a deletion request. Retain the
                        // canonical (type, URL) identity and all existing source links.
                        url: metadata.url ?? stored.url,
                        year: metadata.year ?? stored.year,
                        publisher: metadata.publisher ?? stored.publisher,
                        authors: metadata.authors ?? stored.authors,
                        slug: source.slug,
                    })
                    .where(eq(Publications_Table.id, stored.id));
            } else {
                await tx.insert(Publications_Table).values({ slug: source.slug, ...metadata });
            }
        }
        const signalIds = new Map<string, string>();
        for (const reviewed of uniqueReviewedSignals) {
            const id = await importPublishedSignal(tx, ids, reviewed.signal, reviewed.setSlugs);
            signalIds.set(reviewed.signal.slug, id);
        }
        await refreshUncleBobAggregate(tx, ids);
        // Membership is replaced in this import. Scores must reflect the new
        // complete unique membership, including removed and unreviewed signals.
        await tx.update(SignalSets_Table).set(signalSetScoreAverages());
        return { setIds: ids, signalIds };
    });
}

/** Books/sets-only bootstrap is a catalog import with zero reviewed signals. */
export const importSignalSetsAndBooks = (db: SignalDatabase): Promise<ResolvedSignalSetIds> =>
    importReviewedCatalog(db);

/** The caller must create the published signal and resolve its UUID in the same transaction. */
export async function importPublishedSignal(
    tx: CatalogTransaction,
    resolved: ResolvedSignalSetIds,
    raw: unknown,
    memberships: readonly string[],
): Promise<string> {
    // Also protect direct uses of the exported helper.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`);
    const { supportingPublications, ...seed } = SignalAuthoring_Schema.parse(normalizeTrustedSignalSeed(raw));
    const slugs = validateSetMemberships(memberships);
    // Serialize concurrent imports of the same slug. A failed speculative INSERT
    // would run the DB index trigger before conflict handling and waste a category number.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${seed.slug}, 0))`);
    const [previous] = await tx
        .select({ id: Signals_Table.id, category: Signals_Table.category })
        .from(Signals_Table)
        .where(eq(Signals_Table.slug, seed.slug))
        .limit(1);
    if (previous && previous.category !== seed.category) {
        throw new Error(`Published signal category is immutable: ${seed.slug}`);
    }
    const [stored] = previous
        ? await tx
              .update(Signals_Table)
              .set(seed)
              .where(eq(Signals_Table.id, previous.id))
              .returning({ id: Signals_Table.id })
        : await tx.insert(Signals_Table).values(seed).returning({ id: Signals_Table.id });
    if (!stored) throw new Error(`Signal not persisted: ${seed.slug}`);
    // A published signal's linked sources are an exact, atomically replaced snapshot.
    const sourceSlugs = [...new Set(supportingPublications ?? [])];
    const sourceRows = sourceSlugs.length
        ? await tx
              .select({ id: Publications_Table.id, slug: Publications_Table.slug })
              .from(Publications_Table)
              .where(inArray(Publications_Table.slug, sourceSlugs))
        : [];
    if (sourceRows.length !== sourceSlugs.length) {
        const available = new Set(sourceRows.map((row) => row.slug));
        throw new Error(
            `Unknown publication slug(s): ${sourceSlugs.filter((slug) => !available.has(slug)).join(', ')}`,
        );
    }
    await tx.delete(SignalPublications_Table).where(eq(SignalPublications_Table.signalId, stored.id));
    if (sourceRows.length)
        await tx
            .insert(SignalPublications_Table)
            .values(sourceRows.map((row) => ({ signalId: stored.id, publicationId: row.id })))
            .onConflictDoNothing();
    // Membership is an exact, evidence-backed snapshot; zero or many sets are supported.
    await tx.delete(SignalSetMembers_Table).where(eq(SignalSetMembers_Table.signalId, stored.id));
    if (slugs.length) {
        await tx
            .insert(SignalSetMembers_Table)
            .values(
                slugs.map((slug) => ({
                    signalId: stored.id,
                    setId: requireSetId(resolved, slug),
                })),
            )
            .onConflictDoNothing();
    }
    return stored.id;
}

/** Materialize the deduplicated union of all Robert C. Martin book memberships. */
export async function refreshUncleBobAggregate(tx: CatalogTransaction, ids: ResolvedSignalSetIds): Promise<void> {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`);
    const aggregate = requireSetId(ids, 'unclebob-signals');
    const sources = await tx
        .select({ setId: Books_Table.signalSetId })
        .from(Books_Table)
        .where(sql`'Robert C. Martin' = ANY(${Books_Table.authors})`);
    const sourceIds = sources.map((row) => row.setId).filter((id) => id !== aggregate);
    const matches = sourceIds.length
        ? await tx
              .select({ signalId: SignalSetMembers_Table.signalId })
              .from(SignalSetMembers_Table)
              .where(inArray(SignalSetMembers_Table.setId, sourceIds))
        : [];
    const members = [...new Set(matches.map((row) => row.signalId))];
    await tx.delete(SignalSetMembers_Table).where(eq(SignalSetMembers_Table.setId, aggregate));
    if (members.length)
        await tx
            .insert(SignalSetMembers_Table)
            .values(members.map((signalId) => ({ setId: aggregate, signalId })))
            .onConflictDoNothing();
}

/**
 * Usage:
 * await importReviewedCatalog(db, [
 *     { signal: validatedEditorialSignal, setSlugs: ['clean-code-1e', 'company-google'] },
 * ]);
 * All writes and resolved IDs remain scoped to one transaction.
 * UUIDs and category-specific signal indexes always come from PostgreSQL.
 */
