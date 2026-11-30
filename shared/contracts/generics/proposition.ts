import type { z } from 'zod';

import { Proposition_Response_Schema } from '@art/db/safe';

export const Proposition_GenericResponsePayload = Proposition_Response_Schema;

export type Proposition_GenericResponsePayload = z.infer<typeof Proposition_GenericResponsePayload>;

export const proposition_genericResponse = Proposition_GenericResponsePayload;
