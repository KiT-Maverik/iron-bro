import { z } from 'zod';

import { artLikeState } from '@generics';

export const likeArt_ResponsePayload = artLikeState.extend({
    isLikedByCurrentUser: z.literal(true),
});

export type LikeArt_ResponsePayload = z.infer<typeof likeArt_ResponsePayload>;
