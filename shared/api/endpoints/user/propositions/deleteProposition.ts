import type { AxiosResponse } from 'axios';

import type { Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const deleteProposition = async (propositionId: Id): Promise<AxiosResponse<void>> =>
    userApi.delete(userRoute.proposition.getById(propositionId))
