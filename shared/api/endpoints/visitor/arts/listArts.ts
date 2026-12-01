import type { AxiosResponse } from 'axios';

import type { ListArts_QueryParams, ListArts_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { serializeQueryParams } from '@utils';
import { getPublicReadApi } from '@clients';

export const listArts = async (
    params: ListArts_QueryParams,
): Promise<AxiosResponse<ListArts_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.art.index, {
        params,
        paramsSerializer: {
            serialize: serializeQueryParams,
        },
    });
