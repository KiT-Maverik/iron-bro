import type { AxiosResponse } from 'axios';

import type { GetProposition_ResponsePayload, Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const getProposition = async (propositionId: Id): Promise<AxiosResponse<GetProposition_ResponsePayload>> =>
    userApi.get(userRoute.proposition.getById(propositionId))
