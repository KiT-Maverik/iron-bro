import type { AxiosResponse } from 'axios';

import type { Id, ListArtProducts_ResponsePayload } from '@art/contracts';

import { visitorRoute } from '@routes';
import { getPublicReadApi } from '@clients';

export const listArtProducts = async (artId: Id): Promise<AxiosResponse<ListArtProducts_ResponsePayload>> =>
    await getPublicReadApi().get(visitorRoute.art.product.index(artId));
