import { z } from 'zod';

import { Offer_GenericResponsePayload } from '@generics';

export const listOffers_ResponsePayload = z.array(Offer_GenericResponsePayload);

export type ListOffers_ResponsePayload = z.infer<typeof listOffers_ResponsePayload>;
