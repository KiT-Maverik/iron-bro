import { sql } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import { ArtLikes_Table, ProductLikes_Table } from '@tables/restricted';
import type { ObjectAsSQL } from '@db-types/safe';
import { getColumnRef } from '@utils/safe';

import type { LikesMetadata_Subquery } from '../types.js';

export const artLikesMetadata_Subquery = (
    artIdColumn: AnyPgColumn,
    currentUserId?: string,
): ObjectAsSQL<LikesMetadata_Subquery> => {
    return {
        likesCount: sql<number>`(
			SELECT COALESCE(count("id"), 0)
			FROM "art_likes"
			WHERE "art_id" = ${sql.raw(getColumnRef(artIdColumn))}
		)`,
        isLikedByCurrentUser: currentUserId
            ? sql<boolean>`EXISTS(
				SELECT 1
				FROM ${ArtLikes_Table}
				WHERE ${ArtLikes_Table.artId} = ${sql.raw(getColumnRef(artIdColumn))}
				AND ${ArtLikes_Table.createdById} = ${currentUserId}
			)`
            : sql<boolean>`false`,
    };
};

export const productLikesMetadata_Subquery = (
    productIdColumn: AnyPgColumn,
    currentUserId?: string,
): ObjectAsSQL<LikesMetadata_Subquery> => {
    return {
        likesCount: sql<number>`(
			SELECT COALESCE(count("id"), 0)
			FROM "product_likes"
			WHERE "product_id" = ${sql.raw(getColumnRef(productIdColumn))}
		)`,
        isLikedByCurrentUser: currentUserId
            ? sql<boolean>`EXISTS(
				SELECT 1
				FROM ${ProductLikes_Table}
				WHERE ${ProductLikes_Table.productId} = ${sql.raw(getColumnRef(productIdColumn))}
				AND ${ProductLikes_Table.createdById} = ${currentUserId}
			)`
            : sql<boolean>`false`,
    };
};
