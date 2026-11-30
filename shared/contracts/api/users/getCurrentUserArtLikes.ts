import { z } from 'zod';

import { ArtLike_GenericResponsePayload } from '@generics';

export const getCurrentUserArtLikes_ResponsePayload = z.array(ArtLike_GenericResponsePayload);

export type GetCurrentUserArtLikes_ResponsePayload = z.infer<typeof getCurrentUserArtLikes_ResponsePayload>;
