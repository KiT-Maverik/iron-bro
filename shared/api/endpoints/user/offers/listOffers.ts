import type { AxiosResponse } from 'axios';

import type { ListOffers_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const listOffers = async (): Promise<AxiosResponse<ListOffers_ResponsePayload>> =>
    userApi.get(userRoute.offer.index)
