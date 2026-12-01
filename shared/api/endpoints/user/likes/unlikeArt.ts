import type { AxiosResponse } from 'axios';

import type { Id, UnlikeArt_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const unlikeArt = async (artId: Id): Promise<AxiosResponse<UnlikeArt_ResponsePayload>> =>
    await userApi.delete(userRoute.me.like.art.getById(artId));
