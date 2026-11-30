import { and, count, eq } from 'drizzle-orm';

import type { ArtLikeState, ProductLikeState } from '@art/contracts';
import type { ArtLike_Select, ProductLike_Select } from '@art/db/safe';
import { ArtLikes_Table, Arts_Table, ProductLikes_Table, Products_Table } from '@art/db/restricted';

import { db } from '@lib/postgres.js';
import { error } from '@services';

const getArtLikesCount = async (artId: string): Promise<number> => {
    const [result] = await db
        .select({
            count: count().mapWith(Number),
        })
        .from(ArtLikes_Table)
        .where(eq(ArtLikes_Table.artId, artId));

    return result?.count ?? 0;
};

const getProductLikesCount = async (productId: string): Promise<number> => {
    const [result] = await db
        .select({
            count: count().mapWith(Number),
        })
        .from(ProductLikes_Table)
        .where(eq(ProductLikes_Table.productId, productId));

    return result?.count ?? 0;
};

export const getArtLikesByUser = async (userId: string): Promise<ArtLike_Select[]> =>
    await db.select().from(ArtLikes_Table).where(eq(ArtLikes_Table.createdById, userId));

export const getProductLikesByUser = async (userId: string): Promise<ProductLike_Select[]> =>
    await db.select().from(ProductLikes_Table).where(eq(ProductLikes_Table.createdById, userId));

export const likeArt = async (userId: string, artId: string): Promise<ArtLikeState> => {
    const [existingArt] = await db.select({ id: Arts_Table.id }).from(Arts_Table).where(eq(Arts_Table.id, artId)).limit(1);

    if (!existingArt) {
        return error.basic('notFound', 'likes/likes.service').throw();
    }

    const [existingLike] = await db
        .select({ id: ArtLikes_Table.id })
        .from(ArtLikes_Table)
        .where(and(eq(ArtLikes_Table.artId, artId), eq(ArtLikes_Table.createdById, userId)))
        .limit(1);

    const likesCount = await getArtLikesCount(artId);

    if (existingLike) {
        return {
            isLikedByCurrentUser: true,
            likesCount,
        };
    }

    await db.insert(ArtLikes_Table).values({
        artId,
        createdById: userId,
    });

    return {
        isLikedByCurrentUser: true,
        likesCount: likesCount + 1,
    };
};

export const unlikeArt = async (userId: string, artId: string): Promise<ArtLikeState> => {
    await db
        .delete(ArtLikes_Table)
        .where(and(eq(ArtLikes_Table.artId, artId), eq(ArtLikes_Table.createdById, userId)));

    return {
        isLikedByCurrentUser: false,
        likesCount: await getArtLikesCount(artId),
    };
};

export const likeProduct = async (userId: string, productId: string): Promise<ProductLikeState> => {
    const [existingProduct] = await db
        .select({ id: Products_Table.id })
        .from(Products_Table)
        .where(eq(Products_Table.id, productId))
        .limit(1);

    if (!existingProduct) {
        return error.basic('notFound', 'likes/likes.service').throw();
    }

    const [existingLike] = await db
        .select({ id: ProductLikes_Table.id })
        .from(ProductLikes_Table)
        .where(and(eq(ProductLikes_Table.productId, productId), eq(ProductLikes_Table.createdById, userId)))
        .limit(1);

    const likesCount = await getProductLikesCount(productId);

    if (existingLike) {
        return {
            isLikedByCurrentUser: true,
            likesCount,
        };
    }

    await db.insert(ProductLikes_Table).values({
        productId,
        createdById: userId,
    });

    return {
        isLikedByCurrentUser: true,
        likesCount: likesCount + 1,
    };
};

export const unlikeProduct = async (userId: string, productId: string): Promise<ProductLikeState> => {
    await db
        .delete(ProductLikes_Table)
        .where(and(eq(ProductLikes_Table.productId, productId), eq(ProductLikes_Table.createdById, userId)));

    return {
        isLikedByCurrentUser: false,
        likesCount: await getProductLikesCount(productId),
    };
};
