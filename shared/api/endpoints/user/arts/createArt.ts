import type { AxiosResponse } from 'axios';

import type { CreateArt_RequestPayload, CreateArt_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const createArt = async (request: CreateArt_RequestPayload): Promise<AxiosResponse<CreateArt_ResponsePayload>> =>
    await visitorApi.post(visitorRoute.art.index, request);
