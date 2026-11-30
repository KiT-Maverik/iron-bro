import type { AxiosResponse } from 'axios';

import type { GetCurrentUserProductLikes_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const getCurrentUserProductLikes = async (): Promise<
    AxiosResponse<GetCurrentUserProductLikes_ResponsePayload>
> => await userApi.get(userRoute.me.like.product.index);
