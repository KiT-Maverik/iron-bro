import { apiQueryClient } from '../../query.client';
import type { QueryKey } from '@types';

export const getQueryData = <ResponsePayload>(key: QueryKey) => apiQueryClient.getQueryData<ResponsePayload>([key]);
