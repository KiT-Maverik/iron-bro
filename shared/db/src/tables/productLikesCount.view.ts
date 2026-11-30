import { pgMaterializedView } from 'drizzle-orm/pg-core';
import { count } from 'drizzle-orm';

import { ProductLikes_Table } from './productLike.table';

export const ProductLikesCount_View = pgMaterializedView('product_likes_count').as((qb) =>
    qb
        .select({
            productId: ProductLikes_Table.productId,

            likesCount: count(ProductLikes_Table.id).as('likes_count'),
        })
        .from(ProductLikes_Table)
        .groupBy(ProductLikes_Table.productId),
);

export type ProductLikesCount = typeof ProductLikesCount_View.$inferSelect;
