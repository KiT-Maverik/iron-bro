import type { AxiosResponse } from 'axios';

import type { GetUser_ResponsePayload, Id } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const getUser = async (userId: Id): Promise<AxiosResponse<GetUser_ResponsePayload>> =>
    await visitorApi.get(visitorRoute.user.getById(userId));;
