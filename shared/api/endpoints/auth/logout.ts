import type { AxiosResponse } from 'axios';

import type { Logout_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { userApi } from '@clients';

export const logout = async (): Promise<AxiosResponse<Logout_ResponsePayload>> =>
    await userApi.post(authRoute.logout, undefined, {
        skipAuthRefresh: true,
    });
