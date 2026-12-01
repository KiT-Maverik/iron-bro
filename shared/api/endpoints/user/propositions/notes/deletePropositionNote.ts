import type { AxiosResponse } from 'axios';

import type { Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const deletePropositionNote = async (propositionNoteId: Id): Promise<AxiosResponse<void>> =>
    await userApi.delete(userRoute.proposition.note.getById(propositionNoteId));
