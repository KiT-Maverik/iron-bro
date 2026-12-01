import type { AxiosResponse } from 'axios';

import type { RestorePassword_RequestPayload, RestorePassword_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { visitorApi } from '@clients';

export const restorePassword = async (
    request: RestorePassword_RequestPayload,
): Promise<AxiosResponse<RestorePassword_ResponsePayload>> =>
    await visitorApi.post(authRoute.restorePassword, request, {
        skipAuthRefresh: true,
        skipAuthorization: true,
    });
