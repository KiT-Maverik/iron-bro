import { z } from 'zod';

import { ProductLike_GenericResponsePayload } from '@generics';

export const getCurrentUserProductLikes_ResponsePayload = z.array(ProductLike_GenericResponsePayload);

export type GetCurrentUserProductLikes_ResponsePayload = z.infer<typeof getCurrentUserProductLikes_ResponsePayload>;
