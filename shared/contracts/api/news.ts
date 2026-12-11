import { z } from 'zod';
import { newsConstraints } from '@iron-bro/db/safe';

export const NewsItem_Schema = z
    .object({
        id: z.number().int().positive().safe(),
        title: z.string().min(newsConstraints.title.minLength).max(newsConstraints.title.maxLength),
        description: z.string().min(newsConstraints.description.minLength).max(newsConstraints.description.maxLength),
        createdAt: z.iso.datetime(),
    })
    .strict();

export const NewsList_Schema = z
    .object({
        news: z.array(NewsItem_Schema).max(newsConstraints.pageSize),
        nextCursor: z.number().int().positive().safe().nullable(),
        latestNewsId: z.number().int().nonnegative().safe(),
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
