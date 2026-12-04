import { z } from 'zod';

/** Single source of truth for selectable page sizes in web catalog controls. */
export const PAGINATION_PAGE_SIZES = [4, 8, 12, 24] as const;
export type PaginationPageSize = (typeof PAGINATION_PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE = 8 satisfies PaginationPageSize;

/**
 * Numeric Zod enum generated from the selectable values, not a second
 * hardcoded list. Useful for UI selectors and URL validation.
 */
export const PaginationPageSizeEnum_Schema = z.enum(
    Object.fromEntries(PAGINATION_PAGE_SIZES.map((size) => [`size_${size}`, size])) as Record<
        `size_${PaginationPageSize}`,
        PaginationPageSize
    >,
);

/** UI-selected size; invalid input falls back to the documented default. */
export const PaginationPageSize_Schema = z
    .union([z.string(), z.number()])
    .pipe(z.coerce.number<string | number>())
    .pipe(PaginationPageSizeEnum_Schema)
    .catch(DEFAULT_PAGE_SIZE);

/** Shared HTTP limit: only selectable sizes are valid, everything else resolves to eight. */
export const PaginationLimit_Schema = PaginationPageSize_Schema.default(DEFAULT_PAGE_SIZE);

export const MAX_PAGINATION_PAGE = 10000;
export const PaginationPage_Schema = z.coerce
    .number<string | number>()
    .int()
    .min(1)
    .max(MAX_PAGINATION_PAGE);

export const MAX_PAGINATION_OFFSET = 10000;
export const PaginationOffset_Schema = z.coerce
    .number<string | number>()
    .int()
    .min(0)
    .max(MAX_PAGINATION_OFFSET);

/** Random-access pagination (web catalog); cursor exclusivity is checked by consumers. */
export const PagePaginationQuery_Schema = z
    .object({
        limit: PaginationLimit_Schema,
        page: PaginationPage_Schema.optional(),
    })
    .strict();

/** Offset pagination (public reporter lists). */
export const OffsetPaginationQuery_Schema = z
    .object({
        limit: PaginationLimit_Schema,
        offset: PaginationOffset_Schema.default(0),
    })
    .strict();
