import type { QueryClient } from '@tanstack/react-query';

import type {
    ArtLikeState,
    GetArtProduct_ResponsePayload,
    GetArt_ResponsePayload,
    GetProduct_ResponsePayload,
    ListArtProducts_ResponsePayload,
    ListArts_ResponsePayload,
    ListProducts_ResponsePayload,
    ProductLikeState,
} from '@art/contracts';

const mergeLikeState = <TEntity extends { isLikedByCurrentUser: boolean; likesCount: number }>(
    entity: TEntity,
    nextState: { isLikedByCurrentUser: boolean; likesCount: number },
): TEntity => ({
    ...entity,
    isLikedByCurrentUser: nextState.isLikedByCurrentUser,
    likesCount: Math.max(0, nextState.likesCount),
});

export const updateArtLikeCaches = (queryClient: QueryClient, artId: string, nextState: ArtLikeState): void => {
    queryClient.setQueryData<ListArts_ResponsePayload>(
        ['listArts'],
        (currentArts) =>
            currentArts
                ? {
                      ...currentArts,
                      content: currentArts.content.map((art) => (art.id === artId ? mergeLikeState(art, nextState) : art)),
                  }
                : currentArts,
    );
    queryClient.setQueryData<GetArt_ResponsePayload>(['getArt', artId], (currentArt) =>
        currentArt ? mergeLikeState(currentArt, nextState) : currentArt,
    );
};

export const updateProductLikeCaches = (
    queryClient: QueryClient,
    productId: string,
    nextState: ProductLikeState,
): void => {
    queryClient.setQueryData<ListProducts_ResponsePayload>(
        ['listProducts'],
        (currentProducts) =>
            currentProducts?.map((product) =>
                product.id === productId ? mergeLikeState(product, nextState) : product,
            ) ?? currentProducts,
    );
    queryClient.setQueryData<GetProduct_ResponsePayload>(['getProduct', productId], (currentProduct) =>
        currentProduct ? mergeLikeState(currentProduct, nextState) : currentProduct,
    );
    queryClient.setQueryData<GetArtProduct_ResponsePayload>(['getArtProduct', productId], (currentProduct) =>
        currentProduct ? mergeLikeState(currentProduct, nextState) : currentProduct,
    );
    queryClient.setQueriesData<ListArtProducts_ResponsePayload>(
        { queryKey: ['listArtProducts'] },
        (currentProducts) =>
            currentProducts?.map((product) =>
                product.id === productId ? mergeLikeState(product, nextState) : product,
            ) ?? currentProducts,
    );
};
