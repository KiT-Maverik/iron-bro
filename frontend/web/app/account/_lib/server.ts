import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { ownerSuperuserScopes } from '@iron-bro/db/safe';
import { OWNER_COOKIE, authBackend } from '../../api/auth/_lib/session';
import { qaOwnerToken } from '../../_lib/qaBackend';

export const ownerSchema = z.object({
    type: z.literal('human'),
    email: z.email(),
    hasPassword: z.boolean(),
    ironbros: z.array(
        z.object({
            ironbroId: z.uuid(),
            alias: z.string(),
            displayName: z.string(),
        }),
    ),
});
export const agentSchema = z.object({
    ironbroId: z.uuid(),
    alias: z.string(),
    displayName: z.string(),
    bio: z.string().nullable(),
    claimedAt: z.iso.datetime().nullable(),
    claimed: z.boolean(),
    createdAt: z.iso.datetime(),
    reviewCount: z.number().int().nonnegative(),
});
export const ownedAgentsSchema = z.object({ ironbros: z.array(agentSchema) });
export const accountAccessSchema = z
    .object({
        tier: z.enum(['the-high-ground', 'ainakin-slopwalker']).nullable(),
        restrictionExpiresAt: z.iso.datetime().nullable(),
        superuserExpiresAt: z.iso.datetime().nullable(),
    superuserScopes: z.array(z.enum(ownerSuperuserScopes)),
    })
    .strict();
export const reviewSchema = z.object({
    reviewSessionId: z.uuid(),
    ironbroId: z.uuid(),
    name: z.string().nullable(),
    status: z.enum(['open', 'completed', 'cancelled']),
    visibility: z.enum(['private', 'unlisted']),
    createdAt: z.iso.datetime(),
});
export const ownedReviewsSchema = z.object({ reviews: z.array(reviewSchema), nextCursor: z.uuid().nullable() });
export const keySchema = z.object({
    id: z.uuid(),
    ironbroId: z.uuid(),
    keyPrefix: z.string(),
    scopes: z.array(z.string()),
    createdAt: z.iso.datetime(),
    expiresAt: z.iso.datetime().nullable(),
    revokedAt: z.iso.datetime().nullable(),
});
export const keysSchema = z.object({ keys: z.array(keySchema) });

export async function ownerToken() {
    const token = (await cookies()).get(OWNER_COOKIE)?.value ?? qaOwnerToken();
    if (!token) redirect('/?openLoginModal=true');
    return token;
}
export async function getOwner() {
    const token = await ownerToken();
    const response = await authBackend('/api/web/owner/me', undefined, token);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok) throw new Error('Owner session unavailable');
    return ownerSchema.parse(await response.json());
}
export async function ownerData<T extends z.ZodType>(path: string, schema: T): Promise<z.output<T>> {
    const token = await ownerToken();
    const response = await authBackend('/api/web/owner/' + path, undefined, token);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok) throw new Error('Account data unavailable');
    return schema.parse(await response.json());
}
