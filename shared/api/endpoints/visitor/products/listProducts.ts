import type { AxiosResponse } from 'axios';

import type { ListProducts_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { getPublicReadApi } from '@clients';

export const listProducts = async (): Promise<AxiosResponse<ListProducts_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.product.index);
