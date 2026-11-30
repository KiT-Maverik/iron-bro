import type { z } from 'zod';

import { Art_GenericResponsePayload } from '@generics';

export const getArt_ResponsePayload = Art_GenericResponsePayload;

export type GetArt_ResponsePayload = z.infer<typeof getArt_ResponsePayload>;
