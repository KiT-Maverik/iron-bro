import type { z } from 'zod';

import { artLikesMetadata_SubquerySchema, artSummary_ProjectionSchema } from '@art/db/safe';

import { paginator_QueryParams } from '@common';

import {
    createApiErrorSchema,
    createFiltering_QueryParams_Schema,
    createPaginatedClientViewSchema,
    createPaginatedResponseSchema,
    createSortingQueryParams_Schema,
} from '@utils';

export const listArts_FilterableFields = {
    string: ['ownerId'],
} as const;

export const listArts_SortableFields = ['likesCount', 'ownerId', 'title'] as const;

export const listArts_Filters = createFiltering_QueryParams_Schema(listArts_FilterableFields);

export type ListArts_Filters = z.infer<typeof listArts_Filters>;

export type ListArts_FilterItem = NonNullable<ListArts_Filters['filters']>[number];

export type ListArts_FilterableField = ListArts_FilterItem['field'];

export const listArts_Sorting = createSortingQueryParams_Schema(listArts_SortableFields);

export type ListArts_Sorting = z.infer<typeof listArts_Sorting>;

export type ListArts_SortableField = (typeof listArts_SortableFields)[number];

export const listArts_QueryParams = paginator_QueryParams.merge(listArts_Filters).merge(listArts_Sorting);

export type ListArts_QueryParams = z.infer<typeof listArts_QueryParams>;

export const listArts_Error = createApiErrorSchema(listArts_SortableFields, listArts_FilterableFields.string);

export type ListArts_Error = z.infer<typeof listArts_Error>;

export const listArts_ContentItem = artSummary_ProjectionSchema.and(artLikesMetadata_SubquerySchema);

export type ListArts_ContentItem = z.infer<typeof listArts_ContentItem>;

export const listArts_ResponsePayload = createPaginatedResponseSchema(listArts_ContentItem);

export type ListArts_ResponsePayload = z.infer<typeof listArts_ResponsePayload>;

export const listArts_View = createPaginatedClientViewSchema(listArts_ContentItem);

export type ListArts_View = z.infer<typeof listArts_View>;
