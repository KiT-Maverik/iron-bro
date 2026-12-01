import type { AxiosResponse } from 'axios';

import type { Id, UnlikeProduct_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const unlikeProduct = async (productId: Id): Promise<AxiosResponse<UnlikeProduct_ResponsePayload>> =>
    await userApi.delete(userRoute.me.like.product.getById(productId));
