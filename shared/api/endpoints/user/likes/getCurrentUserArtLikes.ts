import type { AxiosResponse } from 'axios';

import type { GetCurrentUserArtLikes_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const getCurrentUserArtLikes = async (): Promise<AxiosResponse<GetCurrentUserArtLikes_ResponsePayload>> =>
    await userApi.get(userRoute.me.like.art.index);
