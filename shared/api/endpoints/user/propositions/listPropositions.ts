import type { AxiosResponse } from 'axios';

import type { ListPropositions_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const listPropositions = async (): Promise<AxiosResponse<ListPropositions_ResponsePayload>> =>
    userApi.get(userRoute.proposition.index)
