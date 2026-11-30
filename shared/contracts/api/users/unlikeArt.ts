import { z } from 'zod';

import { artLikeState } from '@generics';

export const unlikeArt_ResponsePayload = artLikeState.extend({
    isLikedByCurrentUser: z.literal(false),
});

export type UnlikeArt_ResponsePayload = z.infer<typeof unlikeArt_ResponsePayload>;
