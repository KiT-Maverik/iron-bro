import type { z } from 'zod';

import { Proposition_Request_Schema } from '@art/db/safe';

import { Proposition_GenericResponsePayload } from '@generics';

export const updateProposition_RequestPayload = Proposition_Request_Schema.omit({ id: true });

export type UpdateProposition_RequestPayload = z.infer<typeof updateProposition_RequestPayload>;

export const updateProposition_ResponsePayload = Proposition_GenericResponsePayload;

export type UpdateProposition_ResponsePayload = z.infer<typeof updateProposition_ResponsePayload>;
