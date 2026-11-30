import type { z } from 'zod';

import { PropositionNote_GenericResponsePayload } from '@generics';

export const getPropositionNote_ResponsePayload = PropositionNote_GenericResponsePayload;

export type GetPropositionNote_ResponsePayload = z.infer<typeof getPropositionNote_ResponsePayload>;
