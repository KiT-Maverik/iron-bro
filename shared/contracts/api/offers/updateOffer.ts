import type { z } from 'zod';

import { Offer_Request_Schema } from '@art/db/safe';

import { Offer_GenericResponsePayload } from '@generics';

export const updateOffer_RequestPayload = Offer_Request_Schema.omit({ offerId: true });

export type UpdateOffer_RequestPayload = z.infer<typeof updateOffer_RequestPayload>;

export const updateOffer_ResponsePayload = Offer_GenericResponsePayload;

export type UpdateOffer_ResponsePayload = z.infer<typeof updateOffer_ResponsePayload>;
