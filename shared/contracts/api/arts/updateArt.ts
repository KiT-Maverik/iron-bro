import type { z } from 'zod';

import { Art_Request_Schema } from '@art/db/safe';

import { Art_GenericResponsePayload } from '@generics';

export const updateArt_RequestPayload = Art_Request_Schema.omit({ id: true });

export type UpdateArt_RequestPayload = z.infer<typeof updateArt_RequestPayload>;

export const updateArt_ResponsePayload = Art_GenericResponsePayload;

export type UpdateArt_ResponsePayload = z.infer<typeof updateArt_ResponsePayload>;
