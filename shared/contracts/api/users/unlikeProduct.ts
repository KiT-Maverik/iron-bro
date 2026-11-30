import { z } from 'zod';

import { productLikeState } from '@generics';

export const unlikeProduct_ResponsePayload = productLikeState.extend({
    isLikedByCurrentUser: z.literal(false),
});

export type UnlikeProduct_ResponsePayload = z.infer<typeof unlikeProduct_ResponsePayload>;
