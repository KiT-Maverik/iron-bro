import type { AxiosResponse } from 'axios';

import type { UpdateOffer_RequestPayload, UpdateOffer_ResponsePayload, Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const updateOffer = async (
    offerId: Id,
    request: UpdateOffer_RequestPayload,
): Promise<AxiosResponse<UpdateOffer_ResponsePayload>> =>
    userApi.patch(userRoute.offer.getById(offerId), request)
