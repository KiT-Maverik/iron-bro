import type { AxiosResponse } from 'axios';

import type { CreatePropositionNote_RequestPayload, CreatePropositionNote_ResponsePayload, Id } from '@art/contracts';

import { userRoute } from '@routes';
import { userApi } from '@clients';

export const createPropositionNote = async (
    propositionId: Id,
    request: CreatePropositionNote_RequestPayload,
): Promise<AxiosResponse<CreatePropositionNote_ResponsePayload>> =>
    await userApi.post(userRoute.proposition.note.index(propositionId), request);
