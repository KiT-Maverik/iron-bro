import type { AxiosResponse } from 'axios';

import type { Id, LikeArt_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const likeArt = async (artId: Id): Promise<AxiosResponse<LikeArt_ResponsePayload>> =>
    await userApi.put(userRoute.me.like.art.getById(artId));
