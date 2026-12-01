import type { AxiosResponse } from 'axios';

import type { GetCurrentUser_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { userApi } from '@clients';

export const getCurrentUser = async (): Promise<AxiosResponse<GetCurrentUser_ResponsePayload>> =>
    await userApi.get(authRoute.me);
