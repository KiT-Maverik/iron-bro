import { z } from 'zod';
import { signalConstraints, signalCategoryCodeValues } from '@iron-bro/db/safe';
import { PublicSignalSummary_Schema } from './common';
import { McpSignalQuery_Schema } from '../../mcp';
import { PagePaginationQuery_Schema, PAGINATION_PAGE_SIZES } from '../pagination';

/** Public catalog facets use one selection per dropdown, independently of category/area. */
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

type CursorFilters = Partial<Record<CatalogFacetKey, string>> & {
    category?: (typeof signalCategoryCodeValues)[number];
    area?: (typeof signalConstraints.areas.items.enum)[number];
    setId?: string;
};

const CursorPosition_Schema = z
    .object({
        category: z.enum(signalCategoryCodeValues),
        index: z.number().int().min(1).max(2147483647),
        id: z.uuid(),
    })
    .strict();

const CursorPayload_Schema = z
    .object({
        v: z.literal(1),
        after: CursorPosition_Schema,
        filters: z
            .object({
                category: z.enum(signalCategoryCodeValues).nullable(),
                area: z.enum(signalConstraints.areas.items.enum).nullable(),
                setId: z.uuid().nullable(),
                architectureStyles: z.string().nullable().optional(),
                languages: z.string().nullable().optional(),
                frameworks: z.string().nullable().optional(),
                runtimes: z.string().nullable().optional(),
                ecosystems: z.string().nullable().optional(),
                tools: z.string().nullable().optional(),
                agentEnvironments: z.string().nullable().optional(),
            })
            .strict(),
    })
    .strict();

function readCursorPayload(cursor: string) {
    if (!cursor.startsWith('v1.')) throw new Error('Unsupported signal cursor version');
    return CursorPayload_Schema.parse(JSON.parse(decodeURIComponent(cursor.slice(3))));
}

/** A cursor binds the last position to the category, area and set selection. */
export const SignalListCursor_Schema = z
    .string()
    .min(4)
    .max(4096)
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
    row: { category: (typeof signalCategoryCodeValues)[number]; index: number; id: string },
    filters: CursorFilters,
): string {
    // Fresh server-constructed cursor is statically checked; persisted/untrusted cursors are parsed on read.
    const payload = {
        v: 1,
        after: { category: row.category, index: row.index, id: row.id },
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
    } satisfies z.output<typeof CursorPayload_Schema>;
    return 'v1.' + encodeURIComponent(JSON.stringify(payload));
}

export function parseListCursor(cursor: string, filters: CursorFilters) {
    const { after, filters: original } = readCursorPayload(SignalListCursor_Schema.parse(cursor));
    if (
        original.category !== (filters.category ?? null) ||
        original.area !== (filters.area ?? null) ||
        original.setId !== (filters.setId ?? null) ||
        catalogFacetKeys.some((key) => (original[key] ?? null) !== (filters[key] ?? null))
    ) {
        throw new Error('Signal cursor filters do not match this request');
    }
    return after;
}

export const ListSignals_Input_Schema = z
    .object({
        category: z.enum(signalConstraints.category.enum).optional(),
        area: z.enum(signalConstraints.areas.items.enum).optional(),
        setId: z.uuid().optional(),
        architectureStyles: z.string().trim().min(1).max(128).optional(),
        languages: z.string().trim().min(1).max(128).optional(),
        frameworks: z.string().trim().min(1).max(128).optional(),
        runtimes: z.string().trim().min(1).max(128).optional(),
        ecosystems: z.string().trim().min(1).max(128).optional(),
        tools: z.string().trim().min(1).max(128).optional(),
        agentEnvironments: z.string().trim().min(1).max(128).optional(),
        ...PagePaginationQuery_Schema.shape,
        cursor: SignalListCursor_Schema.optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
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
export const PublicCatalogListSignals_Output_Schema = ListSignals_Output_Schema.safeExtend({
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
    effectiveFilters: McpSignalQuery_Schema.omit({ reviewProfileId: true, cursor: true }).optional(),
}).describe('Read-only catalog selection; no delivery, report obligation or issuance statistics.');
export type SearchReviewProfileSignals_Input = z.input<typeof SearchReviewProfileSignals_Input_Schema>;
export type SearchReviewProfileSignals_Output = z.output<typeof SearchReviewProfileSignals_Output_Schema>;
