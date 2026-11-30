import type { AxiosResponse } from 'axios';

import type { Login_RequestPayload, Login_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { visitorApi } from '@clients';

export const login = async (request: Login_RequestPayload): Promise<AxiosResponse<Login_ResponsePayload>> =>
    await visitorApi.post(authRoute.login, request, {
        skipAuthRefresh: true,
        skipAuthorization: true,
    });
