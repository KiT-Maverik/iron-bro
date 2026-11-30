import type { z } from 'zod';

import { Art_Request_Schema } from '@art/db/safe';

import { Art_GenericResponsePayload } from '@generics';

export const createArt_RequestPayload = Art_Request_Schema.omit({ id: true });

export type CreateArt_RequestPayload = z.infer<typeof createArt_RequestPayload>;

export const createArt_ResponsePayload = Art_GenericResponsePayload;

export type CreateArt_ResponsePayload = z.infer<typeof createArt_ResponsePayload>;
