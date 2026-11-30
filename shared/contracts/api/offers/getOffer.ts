import type { z } from 'zod';

import { Offer_GenericResponsePayload } from '@generics';

export const getOffer_ResponsePayload = Offer_GenericResponsePayload;

export type GetOffer_ResponsePayload = z.infer<typeof getOffer_ResponsePayload>;
