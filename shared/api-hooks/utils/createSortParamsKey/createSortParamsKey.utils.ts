import { QueryKey } from '@types';

export const createSortParamsKey = (k: readonly [QueryKey, ...unknown[]]) => [...k, 'sortParams'] as const;
