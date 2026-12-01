import type { AxiosResponse } from 'axios';

import { userRoute } from '@routes';
import { userApi } from '@clients';

import type { CreateOffer_RequestPayload, CreateOffer_ResponsePayload } from '@art/contracts';

export const createOffer = async (
    request: CreateOffer_RequestPayload,
): Promise<AxiosResponse<CreateOffer_ResponsePayload>> => await userApi.post(userRoute.offer.index, request);
