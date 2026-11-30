import type { z } from 'zod';

import { PropositionNote_Request_Schema } from '@art/db/safe';

import { PropositionNote_GenericResponsePayload } from '@generics';

export const createPropositionNote_RequestPayload = PropositionNote_Request_Schema.omit({ id: true });

export type CreatePropositionNote_RequestPayload = z.infer<typeof createPropositionNote_RequestPayload>;

export const createPropositionNote_ResponsePayload = PropositionNote_GenericResponsePayload;

export type CreatePropositionNote_ResponsePayload = z.infer<typeof createPropositionNote_ResponsePayload>;
