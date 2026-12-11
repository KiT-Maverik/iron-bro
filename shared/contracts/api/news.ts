import { z } from 'zod';
import { newsCategories, newsConstraints, newsTextLengthValid } from '@iron-bro/db/safe';

/** Case-insensitive title query; letters, combining marks and spaces only at every HTTP trust boundary. */
export const NewsSearch_Schema = z.string().min(1).max(80).regex(/^[\p{L}\p{M}]+(?: +[\p{L}\p{M}]+)*$/u);

export const NewsListQuery_Schema = z.object({
    view: z.enum(['new', 'archive']).optional(),
    category: z.enum(newsCategories).optional(),
    q: NewsSearch_Schema.optional(),
    sort: z.enum(['asc', 'desc']).optional(),
    page: z.number().int().min(1).max(100_000).optional(),
}).strict();

export type NewsListQuery = z.output<typeof NewsListQuery_Schema>;

export const NewsItem_Schema = z
    .object({
        id: z.number().int().positive().safe(),
        title: z.string().refine((value) => newsTextLengthValid(value, newsConstraints.title)),
        category: z.enum(newsCategories),
        description: z.string().refine((value) => newsTextLengthValid(value, newsConstraints.description)),
        createdAt: z.iso.datetime(),
    })
    .strict();

export const NewsList_Schema = z
    .object({
        news: z.array(NewsItem_Schema).max(newsConstraints.pageSize),
        nextCursor: z.number().int().positive().safe().nullable(),
        latestNewsId: z.number().int().nonnegative().safe(),
        totalCount: z.number().int().nonnegative().safe().nullable(),
        page: z.number().int().positive().safe().nullable(),
    })
    .strict();

export const NewsStatus_Schema = z.object({ hasUnread: z.boolean() }).strict();
export const NewsSeen_Request_Schema = z
    .object({
        lastSeenNewsId: z.number().int().nonnegative().safe(),
    })
    .strict();
export const NewsSeen_Response_Schema = z
    .object({
        lastSeenNewsId: z.number().int().nonnegative().safe(),
    })
    .strict();

export type NewsItem = z.output<typeof NewsItem_Schema>;

export type NewsList = z.output<typeof NewsList_Schema>;
