import type { AxiosResponse } from 'axios';

import type { GetArt_ResponsePayload, Id } from '@art/contracts';

import { visitorRoute } from '@routes';
import { getPublicReadApi } from '@clients';

export const getArt = async (artId: Id): Promise<AxiosResponse<GetArt_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.art.getById(artId));
