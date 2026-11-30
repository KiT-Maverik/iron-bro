import type { AxiosResponse } from 'axios';

import type { GetPropositionNote_ResponsePayload, Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const getPropositionNote = async (
    propositionNoteId: Id,
): Promise<AxiosResponse<GetPropositionNote_ResponsePayload>> =>
    await userApi.get(userRoute.proposition.note.getById(propositionNoteId));
