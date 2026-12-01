import type { AxiosResponse } from 'axios';

import type { RefreshSession_ResponsePayload } from '@art/contracts';

import { authRoute } from '@routes';
import { visitorApi } from '@clients';

export const refreshSession = async (): Promise<AxiosResponse<RefreshSession_ResponsePayload>> =>
    await visitorApi.post(authRoute.refreshSession, undefined, {
        skipAuthRefresh: true,
        skipAuthorization: true,
    });
