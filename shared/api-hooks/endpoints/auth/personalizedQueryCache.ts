import type { QueryClient } from '@tanstack/react-query';

export const invalidatePersonalizedQueryCaches = async (queryClient: QueryClient): Promise<void> => {
    await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getCurrentUserArtLikes'] }),
        queryClient.invalidateQueries({ queryKey: ['getCurrentUserProductLikes'] }),
        queryClient.invalidateQueries({ queryKey: ['listArts'] }),
        queryClient.invalidateQueries({ queryKey: ['listProducts'] }),
        queryClient.invalidateQueries({ queryKey: ['listArtProducts'] }),
        queryClient.invalidateQueries({ queryKey: ['getArt'] }),
        queryClient.invalidateQueries({ queryKey: ['getArtProduct'] }),
        queryClient.invalidateQueries({ queryKey: ['getProduct'] }),
    ]);
};

export const clearPersonalizedQueryCaches = (queryClient: QueryClient): void => {
    queryClient.removeQueries({ queryKey: ['getCurrentUserArtLikes'] });
    queryClient.removeQueries({ queryKey: ['getCurrentUserProductLikes'] });
    queryClient.removeQueries({ queryKey: ['listArts'] });
    queryClient.removeQueries({ queryKey: ['listProducts'] });
    queryClient.removeQueries({ queryKey: ['listArtProducts'] });
    queryClient.removeQueries({ queryKey: ['getArt'] });
    queryClient.removeQueries({ queryKey: ['getArtProduct'] });
    queryClient.removeQueries({ queryKey: ['getProduct'] });
};
