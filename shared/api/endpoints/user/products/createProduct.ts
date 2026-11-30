import type { AxiosResponse } from 'axios';

import type { CreateProduct_RequestPayload, CreateProduct_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const createProduct = async (
    request: CreateProduct_RequestPayload,
): Promise<AxiosResponse<CreateProduct_ResponsePayload>> => await visitorApi.post(visitorRoute.product.index, request);
