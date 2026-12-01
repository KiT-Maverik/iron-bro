import type { AxiosResponse } from 'axios';

import type { Id, UpdateArt_RequestPayload, UpdateArt_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const updateArt = async (
    artId: Id,
    request: UpdateArt_RequestPayload,
): Promise<AxiosResponse<UpdateArt_ResponsePayload>> => await visitorApi.put(visitorRoute.art.getById(artId), request);
