import type { AxiosResponse } from 'axios';

import type { GetArtProduct_ResponsePayload, Id } from '@art/contracts';

import { visitorRoute } from '@routes';
import { getPublicReadApi } from '@clients';

export const getArtProduct = async (productId: Id): Promise<AxiosResponse<GetArtProduct_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.art.product.getById(productId));
