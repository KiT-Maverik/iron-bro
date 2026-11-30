import { z } from 'zod';

import { productLikeState } from '@generics';

export const likeProduct_ResponsePayload = productLikeState.extend({
    isLikedByCurrentUser: z.literal(true),
});

export type LikeProduct_ResponsePayload = z.infer<typeof likeProduct_ResponsePayload>;
