import { z } from 'zod';

import { User_Select_Schema } from '@schemas/safe';

import type { ArtStakeholders_Subquery, UserSummary_Fragment } from '../types.js';

export const userSummary_FragmentSchema = User_Select_Schema.pick({
    id: true,
    displayName: true,
    avatar: true,
}) satisfies z.ZodType<UserSummary_Fragment>;

export const artStakeholders_SubquerySchema = z.object({
    author: userSummary_FragmentSchema,
    owner: userSummary_FragmentSchema,
}) satisfies z.ZodType<ArtStakeholders_Subquery>;
