import type { AxiosResponse } from 'axios';

import type { ChangePassword_RequestPayload, ChangePassword_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const changePassword = async (
    request: ChangePassword_RequestPayload,
): Promise<AxiosResponse<ChangePassword_ResponsePayload>> => await userApi.put(userRoute.me.password, request);
