import type { AxiosResponse } from 'axios';

import type { Id } from '@art/contracts';

import { visitorRoute } from '@routes';
import { visitorApi } from '@clients';

export const deleteProduct = async (productId: Id): Promise<AxiosResponse<void>> =>
    await visitorApi.delete(visitorRoute.product.getById(productId));
