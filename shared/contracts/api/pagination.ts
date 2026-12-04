import { z } from 'zod';

/** Shared bounded pagination primitives for public HTTP query parameters. */
export const PaginationLimit_Schema = z.coerce.number<string | number>().int().min(1).max(50);
export const PaginationPage_Schema = z.coerce.number<string | number>().int().min(1).max(10000);
export const PaginationOffset_Schema = z.coerce.number<string | number>().int().min(0).max(10000);

/** Random-access pagination (web catalog); page and cursor remain mutually exclusive in consumers. */
export const PagePaginationQuery_Schema = z
    .object({
        limit: PaginationLimit_Schema.default(20),
        page: PaginationPage_Schema.optional(),
    })
    .strict();

/** Offset pagination (public reporter lists). */
export const OffsetPaginationQuery_Schema = z
    .object({
        limit: PaginationLimit_Schema.default(20),
        offset: PaginationOffset_Schema.default(0),
    })
    .strict();
