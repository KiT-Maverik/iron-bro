import type { z } from 'zod';

import { PropositionNote_Response_Schema } from '@art/db/safe';

export const PropositionNote_GenericResponsePayload = PropositionNote_Response_Schema;

export type PropositionNote_GenericResponsePayload = z.infer<typeof PropositionNote_GenericResponsePayload>;

export const propositionNote_genericResponse = PropositionNote_GenericResponsePayload;
