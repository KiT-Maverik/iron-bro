import type { AxiosResponse } from 'axios';

import type { GetOffer_ResponsePayload, Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const getOffer = async (offerId: Id): Promise<AxiosResponse<GetOffer_ResponsePayload>> =>
    userApi.get(userRoute.offer.getById(offerId))
