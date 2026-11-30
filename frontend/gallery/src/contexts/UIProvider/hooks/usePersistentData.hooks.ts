import { useGetCurrentUserArtLikes, useGetCurrentUserProductLikes } from '@art/api-hooks';

export const usePersistentData = (): void => {
    useGetCurrentUserArtLikes({
        staleTime: Number.POSITIVE_INFINITY,
    });
    useGetCurrentUserProductLikes({
        staleTime: Number.POSITIVE_INFINITY,
    });
};
