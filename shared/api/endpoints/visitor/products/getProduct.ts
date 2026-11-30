import type { AxiosResponse } from 'axios';

import type { GetProduct_ResponsePayload, Id } from '@art/contracts';

import { visitorRoute } from '@routes';
import { getPublicReadApi } from '@clients';

export const getProduct = async (productId: Id): Promise<AxiosResponse<GetProduct_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.product.getById(productId));
