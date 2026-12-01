import type { AxiosResponse } from 'axios';

import type { Id, UpdateProduct_RequestPayload, UpdateProduct_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const updateProduct = async (
    productId: Id,
    request: UpdateProduct_RequestPayload,
): Promise<AxiosResponse<UpdateProduct_ResponsePayload>> =>
    await visitorApi.put(visitorRoute.product.getById(productId), request);
