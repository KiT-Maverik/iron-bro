import type { z } from 'zod';

import { Proposition_Request_Schema } from '@art/db/safe';

import { Proposition_GenericResponsePayload } from '@generics';

export const createProposition_RequestPayload = Proposition_Request_Schema.omit({ id: true });

export type CreateProposition_RequestPayload = z.infer<typeof createProposition_RequestPayload>;

export const createProposition_ResponsePayload = Proposition_GenericResponsePayload;

export type CreateProposition_ResponsePayload = z.infer<typeof createProposition_ResponsePayload>;
