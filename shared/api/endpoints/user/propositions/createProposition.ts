import type { AxiosResponse } from 'axios';

import type { CreateProposition_RequestPayload, CreateProposition_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const createProposition = async (
    request: CreateProposition_RequestPayload,
): Promise<AxiosResponse<CreateProposition_ResponsePayload>> =>
    await userApi.post(userRoute.proposition.index, request);
