import type { z } from 'zod';

import { Offer_Request_Schema } from '@art/db/safe';

import { Offer_GenericResponsePayload } from '@generics';

export const createOffer_RequestPayload = Offer_Request_Schema.omit({ offerId: true });

export type CreateOffer_RequestPayload = z.infer<typeof createOffer_RequestPayload>;

export const createOffer_ResponsePayload = Offer_GenericResponsePayload;

export type CreateOffer_ResponsePayload = z.infer<typeof createOffer_ResponsePayload>;
