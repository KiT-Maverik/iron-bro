import { z } from 'zod';

import { PropositionNote_GenericResponsePayload } from '@generics';

export const listPropositionNotes_ResponsePayload = z.array(PropositionNote_GenericResponsePayload);

export type ListPropositionNotes_ResponsePayload = z.infer<typeof listPropositionNotes_ResponsePayload>;
