import { z } from 'zod';

/** Single source of truth for selectable page sizes in web catalog controls. */
export const PAGINATION_PAGE_SIZES = [4, 8, 12, 24] as const;
export type PaginationPageSize = (typeof PAGINATION_PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PaginationPageSize = 8;

/**
 * Numeric Zod enum generated from the selectable values, not a second
 * hardcoded list. Useful for UI selectors and URL validation.
 */
export const PaginationPageSizeEnum_Schema = z.enum(
    Object.fromEntries(PAGINATION_PAGE_SIZES.map((size) => [size, size])) as Record<
        `${PaginationPageSize}`,
        PaginationPageSize
    >,
);

/** UI-selected size; invalid input falls back to the documented default. */
export const PaginationPageSize_Schema = z
    .union([z.string(), z.number()])
    .pipe(z.coerce.number<string | number>())
    .pipe(PaginationPageSizeEnum_Schema)
    .catch(DEFAULT_PAGE_SIZE);

/**
 * Some public clients need non-selectable sizes (e.g. 20 or 50).
 * Always bound arbitrary limits server-side; never trust a client-side select.
 * Missing, malformed, negative and oversized limits all resolve to 8.
 */
export const MAX_PAGINATION_LIMIT = 50;
export const PaginationLimit_Schema = z
    .union([z.string(), z.number()])
    .pipe(z.coerce.number<string | number>().int().min(1).max(MAX_PAGINATION_LIMIT))
    .catch(DEFAULT_PAGE_SIZE)
    .default(DEFAULT_PAGE_SIZE);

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
