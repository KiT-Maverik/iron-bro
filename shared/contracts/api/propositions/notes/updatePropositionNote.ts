import type { z } from 'zod';

import { PropositionNote_Request_Schema } from '@art/db/safe';

import { PropositionNote_GenericResponsePayload } from '@generics';

export const updatePropositionNote_RequestPayload = PropositionNote_Request_Schema.omit({ id: true });

export type UpdatePropositionNote_RequestPayload = z.infer<typeof updatePropositionNote_RequestPayload>;

export const updatePropositionNote_ResponsePayload = PropositionNote_GenericResponsePayload;

export type UpdatePropositionNote_ResponsePayload = z.infer<typeof updatePropositionNote_ResponsePayload>;
