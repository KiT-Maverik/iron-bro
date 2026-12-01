import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';

import type { ApiError } from '@art/contracts';

export const queryKeys = [
    'getCurrentUser',
    'login',
    'logout',
    'register',
    'createUser',
    'updateUser',
    'getCurrentUserArtLikes',
    'getCurrentUserProductLikes',
    'getUser',
    'useLikeArt',
    'useLikeProduct',
    'listUsers',
    'useUnlikeArt',
    'useUnlikeProduct',
    'deleteUser',
    'createPropositionNote',
    'updatePropositionNote',
    'getPropositionNote',
    'listPropositionNotes',
    'deletePropositionNote',
    'createProposition',
    'updateProposition',
    'getProposition',
    'listPropositions',
    'deleteProposition',
    'createOffer',
    'updateOffer',
    'getOffer',
    'listOffers',
    'deleteOffer',
    'createProduct',
    'updateProduct',
    'getProduct',
    'listProducts',
    'listSignals',
    'getSignal',
    'deleteProduct',
    'createArt',
    'updateArt',
    'getArt',
    'getArtProduct',
    'listArtProducts',
    'listArts',
    'deleteArt',
] as const;

export type QueryKey = (typeof queryKeys)[number];

export type UnifiedQueryKey<TBaseKey extends QueryKey = QueryKey> = readonly [TBaseKey, ...ReadonlyArray<unknown>];

export type UnifiedQueryOptions<
    ResponsePayload,
    ProcessedData,
    TQueryKey extends UnifiedQueryKey = readonly [QueryKey],
    ErrorResponse = ApiError,
> = Omit<UseQueryOptions<ResponsePayload, ErrorResponse, ProcessedData, TQueryKey>, 'queryFn' | 'queryKey'>;

export type UnifiedQueryResult<ResponsePayload, Error = ApiError> = UseQueryResult<ResponsePayload, Error>;

export type SearchController_LocalStorageKey = string | null;

export interface Search_ControllerProps {
    localStorageKey?: SearchController_LocalStorageKey;
}
