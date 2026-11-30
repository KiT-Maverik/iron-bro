import type { AxiosResponse } from 'axios';

import type { ListUsers_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const listUsers = async (): Promise<AxiosResponse<ListUsers_ResponsePayload>> =>
    await visitorApi.get(visitorRoute.user.index);;
