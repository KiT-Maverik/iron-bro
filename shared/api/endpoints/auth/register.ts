import type { AxiosResponse } from 'axios';

import type { Register_RequestPayload, Register_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { visitorApi } from '@clients';

export const register = async (request: Register_RequestPayload): Promise<AxiosResponse<Register_ResponsePayload>> =>
    await visitorApi.post(authRoute.register, request, {
        skipAuthRefresh: true,
        skipAuthorization: true,
    });
