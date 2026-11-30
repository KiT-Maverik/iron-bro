import type { z } from 'zod';

import { Offer_Response_Schema } from '@art/db/safe';

export const Offer_GenericResponsePayload = Offer_Response_Schema;

export type Offer_GenericResponsePayload = z.infer<typeof Offer_GenericResponsePayload>;

export const offer_genericResponse = Offer_GenericResponsePayload;
