import type { AxiosResponse } from 'axios';

import type { Id, LikeProduct_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const likeProduct = async (productId: Id): Promise<AxiosResponse<LikeProduct_ResponsePayload>> =>
    await userApi.put(userRoute.me.like.product.getById(productId));
