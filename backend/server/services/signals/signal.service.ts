import { and, asc, count, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { catalogFacetKeys, splitCatalogFilter, withPublicCatalogSortDefaults } from '@iron-bro/contracts/api';
import { parseSignalCode } from '@iron-bro/db/safe';
import {
    type SignalDatabase,
    Signals_Table,
    SignalStatistics_Table,
    SignalSetMembers_Table,
    SignalSets_Table,
} from '@iron-bro/db/restricted';
import {
    GetSignal_Input_Schema,
    SignalId_Input_Schema,
    ListSignals_Input_Schema,
    makeListCursor,
    parseListCursor,
} from '@iron-bro/contracts/api';
import type {
    GetSignal_Input,
    GetSignal_Output,
    GetSignalStatistics_Output,
    ListSignals_Input,
    PublicCatalogListSignals_Output,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import {
    MIN_PUBLIC_STATISTICS_DELIVERIES,
    MIN_PUBLIC_STATISTICS_BUCKET_COUNT,
} from '../../constants/statistics.constants.js';
import { signalPublicProjection, signalSummaryProjection, projectSignalNested } from './signal.projection.js';
import { organizeSignalStatistics } from './signalStatistics.projection.js';

/**
 * Read-only public catalog. SQL orders the full result before LIMIT/OFFSET.
 * Suppressed scores always follow publishable scores, sorted by natural identity.
 */
export async function listPublishedSignals(
    raw: ListSignals_Input,
    database: SignalDatabase = db,
): Promise<PublicCatalogListSignals_Output> {
    const input = ListSignals_Input_Schema.parse(withPublicCatalogSortDefaults(raw));
    const predicates: SQL[] = [];
    if (input.category) {
        predicates.push(
            inArray(
                Signals_Table.category,
                splitCatalogFilter(input.category) as (typeof Signals_Table.$inferSelect.category)[],
            ),
        );
    }
    if (input.area) {
        const selected = splitCatalogFilter(input.area);
        predicates.push(
            sql`${Signals_Table.areas} && ARRAY[${sql.join(
                selected.map((value) => sql`${value}`),
                sql`, `,
            )}]::signal_area[]`,
        );
    }
    for (const key of catalogFacetKeys) {
        const selected = splitCatalogFilter(input[key]);
        if (!selected.length) continue;
        const column = Signals_Table[key];
        const match = sql`${column} && ARRAY[${sql.join(
            selected.map((value) => sql`${value}`),
            sql`, `,
        )}]::text[]`;
        predicates.push(
            (key === 'architectureStyles' || key === 'languages' || key === 'frameworks') &&
                selected.some((value) => value !== 'agnostic')
                ? sql`(${match} OR 'agnostic' = ANY(${column}))`
                : match,
        );
    }
    if (input.setId)
        predicates.push(sql`EXISTS (
    SELECT 1 FROM ${SignalSetMembers_Table}
    INNER JOIN ${SignalSets_Table} ON ${SignalSets_Table.id} = ${SignalSetMembers_Table.setId}
    WHERE ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
    AND ${SignalSetMembers_Table.setId} = ${input.setId}::uuid
    AND ${SignalSets_Table.visibility} = 'public'
  )`);

    // Signals enter the public catalog on insertion. Initial revision backfills
    // use migration time, so createdAt is the original catalog publication date.
    const byPublicationDate = input.sortBy === 'publishedAt';
    // Use the same numeric sort key for SQL ordering and cursor comparisons.
    // Epoch microseconds preserve PostgreSQL precision for contemporary dates.
    const publicationKey = sql<number>`(extract(epoch from ${Signals_Table.createdAt}) * 1000000)::double precision`;
    const scoreColumn =
        input.sortBy === 'weight'
            ? Signals_Table.weight
            : input.sortBy === 'rating'
              ? Signals_Table.rating
              : input.sortBy === 'consensusScore'
                ? Signals_Table.consensusScore
                : Signals_Table.performanceScore;
    // Match the detail endpoint's delivery gate, not the hidden raw score.
    const published = sql`EXISTS (
        SELECT 1 FROM ${SignalStatistics_Table}
        WHERE ${SignalStatistics_Table.signalId} = ${Signals_Table.id}
          AND ${SignalStatistics_Table.parameter} = 'delivery'
          AND ${SignalStatistics_Table.value} = 'served'
          AND ${SignalStatistics_Table.count} >= ${MIN_PUBLIC_STATISTICS_DELIVERIES}
    )`;
    // Apply the existing public delivery gate to cards, not just score sorting.
    const publicServed = sql<number | null>`(
        SELECT CASE WHEN stats.count >= ${MIN_PUBLIC_STATISTICS_DELIVERIES}
            THEN stats.count ELSE NULL END
        FROM ${SignalStatistics_Table} AS stats
        WHERE stats.signal_id = signals.id
          AND stats.parameter = 'delivery'
          AND stats.value = 'served'
    )`.mapWith({
        mapFromDriverValue: (value: unknown) => (value === null ? null : Number(value)),
    });
    // NULL Consensus is unavailable evidence, not 0% agreement. Rank it after
    // observed values, like privacy-suppressed scores, in both sort directions.
    const scored = input.sortBy ? sql`(${published} AND ${scoreColumn} IS NOT NULL)` : sql`FALSE`;
    const rank =
        input.sortBy && !byPublicationDate ? sql<number>`CASE WHEN ${scored} THEN 0 ELSE 1 END` : sql<number>`0`;
    const score = byPublicationDate
        ? publicationKey
        : input.sortBy
          ? sql<number | null>`CASE WHEN ${scored} THEN ${scoreColumn} ELSE NULL END`
          : sql<number | null>`NULL::double precision`;
    const tieAfter = (after: { category: string; index: number; id: string }) =>
        // If all seeded signals share a timestamp, use the highest allocated
        // category index first for newest-first, rather than showing old signals.
        byPublicationDate && input.sortOrder === 'desc'
            ? sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
                < (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`
            : sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
                > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`;

    const cursorPredicates: SQL[] = [];
    if (input.cursor) {
        const after = parseListCursor(input.cursor, input);
        if (!input.sortBy) {
            cursorPredicates.push(tieAfter(after));
        } else if (after.rank === 1) {
            cursorPredicates.push(sql`${rank} = 1 AND ${tieAfter(after)}`);
        } else {
            const scoreAfter =
                input.sortOrder === 'desc' ? sql`${score} < ${after.score}` : sql`${score} > ${after.score}`;
            cursorPredicates.push(sql`(
                ${rank} > ${after.rank}
                OR (${rank} = ${after.rank} AND (
                    ${scoreAfter}
                    OR (${score} = ${after.score} AND ${tieAfter(after)})
                ))
            )`);
        }
    }

    // Publication dates are available to everyone, so they need no disclosure
    // rank. PostgreSQL interprets ORDER BY 0 as a column position, not a constant.
    const ordering: SQL[] = [
        ...(input.sortBy && !byPublicationDate ? [asc(rank)] : []),
        ...(input.sortBy ? [input.sortOrder === 'desc' ? desc(score) : asc(score)] : []),
        ...(byPublicationDate && input.sortOrder === 'desc'
            ? [desc(Signals_Table.category), desc(Signals_Table.index), desc(Signals_Table.id)]
            : [asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id)]),
    ];

    // Count and page use one repeatable-read snapshot; future HTTP requests may
    // observe changed scores as feedback is ingested (live pagination limitation).
    return database.transaction(
        async (tx) => {
            const [countRow] = await tx
                .select({ totalCount: count() })
                .from(Signals_Table)
                .where(and(...predicates));
            const rows = await tx
                .select({
                    ...signalSummaryProjection,
                    sortRank: rank,
                    sortScore: score.mapWith({
                        mapFromDriverValue: (value: unknown) => (value === null ? null : Number(value)),
                    }),
                    publicServed,
                    scoreWeight: Signals_Table.weight,
                    scoreRating: Signals_Table.rating,
                    scorePerformance: Signals_Table.performanceScore,
                    scoreConsensus: Signals_Table.consensusScore,
                })
                .from(Signals_Table)
                .where(and(...predicates, ...cursorPredicates))
                .orderBy(...ordering)
                .limit(input.limit + 1)
                .offset(input.page ? (input.page - 1) * input.limit : 0);
            const hasMore = rows.length > input.limit;
            const pageRows = rows.slice(0, input.limit);
            const signals = pageRows.map(
                ({
                    sortRank: _rank,
                    sortScore: _score,
                    publicServed: served,
                    scoreWeight,
                    scoreRating,
                    scorePerformance,
                    scoreConsensus,
                    ...signal
                }) => ({
                    ...signal,
                    performance:
                        served === null
                            ? null
                            : {
                                  served,
                                  scores: {
                                      weight: scoreWeight,
                                      rating: scoreRating,
                                      performanceScore: scorePerformance,
                                      consensusScore: scoreConsensus,
                                  },
                              },
                }),
            );
            return {
                signals,
                totalCount: countRow?.totalCount ?? 0,
                nextCursor: hasMore && pageRows.length ? makeListCursor(pageRows[pageRows.length - 1]!, input) : null,
            } satisfies PublicCatalogListSignals_Output;
        },
        { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
}

export async function getPublishedSignal(
    raw: GetSignal_Input,
    database: SignalDatabase = db,
): Promise<GetSignal_Output | null> {
    const { id } = GetSignal_Input_Schema.parse(raw);
    const identifier = SignalId_Input_Schema.safeParse({ id });
    const code = parseSignalCode(id);
    const condition = identifier.success
        ? eq(Signals_Table.id, identifier.data.id)
        : code
          ? and(eq(Signals_Table.category, code.category), eq(Signals_Table.index, code.index))
          : eq(Signals_Table.slug, id);
    const [signal] = await database
        .select({
            ...signalPublicProjection,
            scoreWeight: Signals_Table.weight,
            scoreRating: Signals_Table.rating,
            scorePerformance: Signals_Table.performanceScore,
            scoreConsensus: Signals_Table.consensusScore,
        })
        .from(Signals_Table)
        .where(condition)
        .limit(1);
    if (!signal) return null;
    const { scoreWeight, scoreRating, scorePerformance, scoreConsensus, ...publicSignal } = signal;
    const statistics = organizeSignalStatistics(await loadPublicSignalStatisticBuckets(signal.id, database));
    return {
        ...projectSignalNested(publicSignal),
        // Scores share the existing public statistics gate.
        statistics: statistics
            ? {
                  ...statistics,
                  scores: {
                      weight: scoreWeight,
                      rating: scoreRating,
                      performanceScore: scorePerformance,
                      consensusScore: scoreConsensus,
                  },
              }
            : null,
    } satisfies GetSignal_Output;
}

// Suppressed buckets are unknown, not zeros; no per-user data is exposed.
async function loadPublicSignalStatisticBuckets(
    id: string,
    database: SignalDatabase = db,
): Promise<GetSignalStatistics_Output> {
    const rows = await database
        .select({
            parameter: SignalStatistics_Table.parameter,
            value: SignalStatistics_Table.value,
            count: SignalStatistics_Table.count,
        })
        .from(SignalStatistics_Table)
        .where(eq(SignalStatistics_Table.signalId, id));

    const total = rows
        .filter((row) => row.parameter === 'delivery' && row.value === 'served')
        .reduce((count, row) => count + row.count, 0);
    return {
        signalId: id,
        buckets:
            total >= MIN_PUBLIC_STATISTICS_DELIVERIES
                ? rows.filter((row) => row.count >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT)
                : null,
    } satisfies GetSignalStatistics_Output;
}

export async function getPublishedSignalStatistics(raw: { id: string }) {
    const { id } = GetSignal_Input_Schema.parse(raw);
    const [signal] = await db
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, id))
        .limit(1);
    return signal ? loadPublicSignalStatisticBuckets(id) : null;
}
