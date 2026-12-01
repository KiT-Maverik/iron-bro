import type { AxiosResponse } from 'axios';

import type { Id, ListPropositionNotes_ResponsePayload } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const listPropositionNotes = async (
    propositionId: Id,
): Promise<AxiosResponse<ListPropositionNotes_ResponsePayload>> =>
    userApi.get(userRoute.proposition.note.index(propositionId))
