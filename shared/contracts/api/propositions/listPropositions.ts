import { z } from 'zod';

import { Proposition_GenericResponsePayload } from '@generics';

export const listPropositions_ResponsePayload = z.array(Proposition_GenericResponsePayload);

export type ListPropositions_ResponsePayload = z.infer<typeof listPropositions_ResponsePayload>;
