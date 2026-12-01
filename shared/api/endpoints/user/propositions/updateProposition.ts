import type { AxiosResponse } from 'axios';

import type { Id, UpdateProposition_RequestPayload, UpdateProposition_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const updateProposition = async (
    propositionId: Id,
    request: UpdateProposition_RequestPayload,
): Promise<AxiosResponse<UpdateProposition_ResponsePayload>> =>
    userApi.patch(userRoute.proposition.getById(propositionId), request)
