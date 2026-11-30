import type { AxiosResponse } from 'axios';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const deleteArt = async (artId: string): Promise<AxiosResponse<void>> =>
    await visitorApi.delete(visitorRoute.art.getById(artId));
