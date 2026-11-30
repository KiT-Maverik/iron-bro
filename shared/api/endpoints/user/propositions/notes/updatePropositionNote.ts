import type { AxiosResponse } from 'axios';

import type { Id, UpdatePropositionNote_RequestPayload, UpdatePropositionNote_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const updatePropositionNote = async (
    propositionNoteId: Id,
    request: UpdatePropositionNote_RequestPayload,
): Promise<AxiosResponse<UpdatePropositionNote_ResponsePayload>> =>
    await userApi.put(userRoute.proposition.note.getById(propositionNoteId), request);
