import { pgMaterializedView } from 'drizzle-orm/pg-core';
import { count } from 'drizzle-orm';

import { ArtLikes_Table } from './artLike.table';

export const ArtLikesCount_View = pgMaterializedView('art_likes_count').as((qb) =>
    qb
        .select({
            artId: ArtLikes_Table.artId,

            likesCount: count(ArtLikes_Table.id).as('likes_count'),
        })
        .from(ArtLikes_Table)
        .groupBy(ArtLikes_Table.artId),
);

export type ArtLikesCount = typeof ArtLikesCount_View.$inferSelect;
