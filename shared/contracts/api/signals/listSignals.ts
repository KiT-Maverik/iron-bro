import { z } from 'zod';
import {
    CatalogMultiFilter_Schema,
    CatalogApplicabilityFilter_Schema,
    catalogEnumFilterSchema,
} from '../catalogMultiFilter';
import { signalConstraints, signalCategoryCodeValues, reviewBatchSizes } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';
import { AppliedThresholds_Schema, McpSignalQuery_Schema } from '../../mcp';
import { PagePaginationQuery_Schema, PAGINATION_PAGE_SIZES } from '../pagination';
import { PublicCardPerformance_Schema } from '../performanceScores';

/** Public catalog facets accept multiple selections in one comma-separated URL parameter. */
export const catalogFacetKeys = [
    'architectureStyles',
    'languages',
    'frameworks',
    'runtimes',
    'ecosystems',
    'tools',
    'agentEnvironments',
] as const;

export type CatalogFacetKey = (typeof catalogFacetKeys)[number];

/** Canonical suggestions; the underlying signal taxonomy permits other values. */
export const catalogFacetOptions = {
    architectureStyles: signalConstraints.architectureStyles.items.suggestedValues,
    languages: signalConstraints.languages.items.suggestedValues,
    frameworks: signalConstraints.frameworks.items.suggestedValues,
    runtimes: signalConstraints.runtimes.items.suggestedValues,
    ecosystems: signalConstraints.ecosystems.items.suggestedValues,
    tools: signalConstraints.tools.items.suggestedValues,
    agentEnvironments: signalConstraints.agentEnvironments.items.suggestedValues,
} as const;

/** Public catalog sorting is independent of Premium thresholds. */
export const catalogSortFields = ['weight', 'rating', 'performanceScore', 'consensusScore', 'publishedAt'] as const;
export const catalogSortOrders = ['asc', 'desc'] as const;
export type CatalogSortBy = (typeof catalogSortFields)[number];
export type CatalogSortOrder = (typeof catalogSortOrders)[number];

/** Canonical newest-first default for all public visitor catalog entry points. */
export const defaultPublicCatalogSort = { sortBy: 'publishedAt', sortOrder: 'desc' } as const;

/** Preserve validation of malformed partial sorts, but default a missing pair. */
export function withPublicCatalogSortDefaults<T extends { sortBy?: unknown; sortOrder?: unknown }>(input: T) {
    return input.sortBy === undefined && input.sortOrder === undefined
        ? { ...input, ...defaultPublicCatalogSort }
        : input;
}

type CursorFilters = Partial<Record<CatalogFacetKey, string>> & {
    category?: string;
    area?: string;
    setId?: string;
    sortBy?: CatalogSortBy;
    sortOrder?: CatalogSortOrder;
};

const CursorPosition_Schema = z
    .object({
        category: z.enum(signalCategoryCodeValues),
        index: z.number().int().min(1).max(2147483647),
        id: z.uuid(),
        /** Zero means visible sort value, one means suppressed and ordered only by identity. */
        rank: z.number().int().min(0).max(1),
        score: z.number().finite().nullable(),
    })
    .strict();

const CursorPayload_Schema = z
    .object({
        v: z.literal(2),
        after: CursorPosition_Schema,
        sortBy: z.enum(catalogSortFields).nullable(),
        sortOrder: z.enum(catalogSortOrders),
        filters: z
            .object({
                category: z.string().nullable(),
                area: z.string().nullable(),
                setId: z.uuid().nullable(),
                architectureStyles: z.string().nullable(),
                languages: z.string().nullable(),
                frameworks: z.string().nullable(),
                runtimes: z.string().nullable(),
                ecosystems: z.string().nullable(),
                tools: z.string().nullable(),
                agentEnvironments: z.string().nullable(),
            })
            .strict(),
    })
    .strict();

function readCursorPayload(cursor: string) {
    // v1 carried only natural positions and cannot safely resume a scored query.
    if (!cursor.startsWith('v2.')) throw new Error('Unsupported signal cursor version');
    return CursorPayload_Schema.parse(JSON.parse(decodeURIComponent(cursor.slice(3))));
}

/** Opaque token binds every public facet, sort mode and last visible position. */
export const SignalListCursor_Schema = z
    .string()
    .min(4)
    .max(65536)
    .refine(
        (cursor) => {
            try {
                readCursorPayload(cursor);
                return true;
            } catch {
                return false;
            }
        },
        { message: 'Invalid signal cursor' },
    );

export function makeListCursor(
    row: {
        category: (typeof signalCategoryCodeValues)[number];
        index: number;
        id: string;
        sortRank?: number;
        sortScore?: number | null;
    },
    filters: CursorFilters,
): string {
    const sortBy = filters.sortBy ?? null;
    const rank = sortBy ? row.sortRank : 0;
    const score = sortBy && rank === 0 ? row.sortScore : null;
    const payload = CursorPayload_Schema.parse({
        v: 2,
        after: { category: row.category, index: row.index, id: row.id, rank, score },
        sortBy,
        sortOrder: filters.sortOrder ?? 'asc',
        filters: {
            category: filters.category ?? null,
            area: filters.area ?? null,
            setId: filters.setId ?? null,
            architectureStyles: filters.architectureStyles ?? null,
            languages: filters.languages ?? null,
            frameworks: filters.frameworks ?? null,
            runtimes: filters.runtimes ?? null,
            ecosystems: filters.ecosystems ?? null,
            tools: filters.tools ?? null,
            agentEnvironments: filters.agentEnvironments ?? null,
        },
    });
    if (sortBy === 'publishedAt' && payload.after.rank !== 0) {
        throw new Error('Publication date cursor cannot be suppressed');
    }
    if (sortBy && (payload.after.rank === 0) !== (payload.after.score !== null)) {
        throw new Error('Invalid score cursor position');
    }
    return 'v2.' + encodeURIComponent(JSON.stringify(payload));
}

export function parseListCursor(cursor: string, filters: CursorFilters) {
    const { after, filters: original, sortBy, sortOrder } = readCursorPayload(SignalListCursor_Schema.parse(cursor));
    if (
        sortBy !== (filters.sortBy ?? null) ||
        sortOrder !== (filters.sortOrder ?? 'asc') ||
        original.category !== (filters.category ?? null) ||
        original.area !== (filters.area ?? null) ||
        original.setId !== (filters.setId ?? null) ||
        catalogFacetKeys.some((key) => original[key] !== (filters[key] ?? null))
    ) {
        throw new Error('Signal cursor filters or sorting do not match this request');
    }
    if (
        (sortBy === 'publishedAt' && after.rank !== 0) ||
        (sortBy && (after.rank === 0) !== (after.score !== null)) ||
        (!sortBy && (after.rank !== 0 || after.score !== null))
    ) {
        throw new Error('Invalid signal cursor sort position');
    }
    return after;
}

export const ListSignals_Input_Schema = z
    .object({
        category: catalogEnumFilterSchema(signalConstraints.category.enum).optional(),
        area: catalogEnumFilterSchema(signalConstraints.areas.items.enum).optional(),
        setId: z.uuid().optional(),
        architectureStyles: CatalogApplicabilityFilter_Schema.optional(),
        languages: CatalogApplicabilityFilter_Schema.optional(),
        frameworks: CatalogApplicabilityFilter_Schema.optional(),
        runtimes: CatalogMultiFilter_Schema.optional(),
        ecosystems: CatalogMultiFilter_Schema.optional(),
        tools: CatalogMultiFilter_Schema.optional(),
        agentEnvironments: CatalogMultiFilter_Schema.optional(),
        sortBy: z.enum(catalogSortFields).optional(),
        sortOrder: z.enum(catalogSortOrders).default('asc'),
        ...PagePaginationQuery_Schema.shape,
        cursor: SignalListCursor_Schema.optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
        if (!value.sortBy && value.sortOrder !== 'asc') {
            ctx.addIssue({ code: 'custom', message: 'Sort order requires a sort field', path: ['sortOrder'] });
        }
        if (value.cursor && value.page !== undefined) {
            ctx.addIssue({ code: 'custom', message: 'Page and cursor cannot be combined', path: ['page'] });
        }
        if (value.cursor) {
            try {
                parseListCursor(value.cursor, value);
            } catch {
                ctx.addIssue({
                    code: 'custom',
                    message: 'Cursor belongs to different filters or is invalid',
                    path: ['cursor'],
                });
            }
        }
    });

export const ListSignals_Output_Schema = z
    .object({
        signals: z.array(PublicSignalSummary_Schema).max(Math.max(...PAGINATION_PAGE_SIZES)),
        nextCursor: z.string().nullable(),
        // Optional here for compatibility with authenticated review-profile searches.
        totalCount: z.number().int().min(0).optional(),
    })
    .strict();

/** The public visitor catalog always supplies an exact count of the current filtered set. */
/** Public HTTP client accepts older deployed pages while retaining new card metrics. */
export const VisitorListSignals_Output_Schema = ListSignals_Output_Schema.safeExtend({
    signals: z
        .array(
            PublicSignalSummary_Schema.safeExtend({
                performance: PublicCardPerformance_Schema.nullable().default(null),
            }),
        )
        .max(Math.max(...PAGINATION_PAGE_SIZES)),
});

export type VisitorListSignals_Output = z.output<typeof VisitorListSignals_Output_Schema>;

export const PublicCatalogListSignals_Output_Schema = VisitorListSignals_Output_Schema.safeExtend({
    totalCount: z.number().int().min(0),
});

export type PublicCatalogListSignals_Output = z.output<typeof PublicCatalogListSignals_Output_Schema>;

export type ListSignals_Input = z.input<typeof ListSignals_Input_Schema>;
export type ListSignals_Output = z.output<typeof ListSignals_Output_Schema>;

/** Protected HTTP JSON-body catalog search; not an issuance API or public visitor listing. */
export const SearchReviewProfileSignals_Input_Schema = McpSignalQuery_Schema.describe(
    'Authenticated owner-only profile-aware signal catalog query. The backend verifies Premium entitlement before using saved profiles or private sets.',
);
export const SearchReviewProfileSignals_Output_Schema = ListSignals_Output_Schema.safeExtend({
    // Owner-only search can return a full canonical 50-signal page; public catalog remains capped at 24.
    signals: z.array(PublicSignalSummary_Schema).max(Math.max(...reviewBatchSizes)),
    thresholds: AppliedThresholds_Schema.optional().describe(
        'Effective policy for an authenticated Premium search only.',
    ),
    effectiveFilters: McpSignalQuery_Schema.omit({ reviewProfileId: true, cursor: true }).optional(),
}).describe('Read-only catalog selection; no delivery, report obligation or issuance statistics.');
export type SearchReviewProfileSignals_Input = z.input<typeof SearchReviewProfileSignals_Input_Schema>;
export type SearchReviewProfileSignals_Output = z.output<typeof SearchReviewProfileSignals_Output_Schema>;
