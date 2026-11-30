import { z } from 'zod';

import { dateTime, id } from '@art/contracts';
import type { UserCredentialRecord_Select } from '@art/db/safe';

export const userCredentialRecord = z.object({
    userId: id,
    passwordHash: z.string().min(1),
});

export type UserCredentialRecord = UserCredentialRecord_Select;

export const authSessionRecord = z.object({
    createdOn: dateTime,
    expiresOn: dateTime,
    id,
    refreshTokenHash: z.string().min(1),
    rotatedOn: dateTime.nullish(),
    revokedOn: dateTime.nullish(),
    userId: id,
});

export type AuthSessionRecord = z.infer<typeof authSessionRecord>;
