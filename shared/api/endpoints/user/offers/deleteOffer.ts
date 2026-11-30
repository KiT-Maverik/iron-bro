import type { AxiosResponse } from 'axios';

import type { Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const deleteOffer = async (offerId: Id): Promise<AxiosResponse<void>> =>
    userApi.delete(userRoute.offer.getById(offerId))
