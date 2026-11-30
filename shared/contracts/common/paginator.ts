import type { GridPaginationModel } from '@mui/x-data-grid';
import { z, type ZodType } from 'zod';

import type { Paginator_Response } from '@art/db/safe/types';

export const paginatorLimitOptions_Schema = z.union([
    z.literal(12),
    z.literal(24),
    z.literal(48),
    z.literal(72),
    z.literal(96),
]) satisfies ZodType<Paginator_Response['limit']>;

export const paginatorTotal_Schema = z.number().int().nonnegative() satisfies ZodType<Paginator_Response['total']>;

export const paginator_ResponseSchema = z.object({
    limit: paginatorLimitOptions_Schema,

    offset: z.number().int().nonnegative(),

    total: paginatorTotal_Schema,
}) satisfies ZodType<Paginator_Response>;

export const paginator_MuiGrid_Schema = z.object({
    page: z.number().int().positive(),
    pageSize: paginatorLimitOptions_Schema,
}) satisfies ZodType<GridPaginationModel>;

export type Paginator_MuiGrid = z.infer<typeof paginator_MuiGrid_Schema>;

export const paginator_ClientView_Schema = paginator_MuiGrid_Schema.extend({
    total: paginatorTotal_Schema,
    hasNextPage: z.boolean(),
});

export type Paginator_ClientView = z.infer<typeof paginator_ClientView_Schema>;
