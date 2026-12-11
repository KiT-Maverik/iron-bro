'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { accessQueryOptions } from './useSuperuserAccess';
import { accessQueryKey } from '../_lib/accessQueryKey';
import type { OwnerSuperuserScope } from '@iron-bro/db/safe';

async function ownerAction(action: string, values: Record<string, string> = {}) {
    const response = await fetch('/api/auth/owner/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: new URLSearchParams(values),
    });
    if (!response.ok) throw new Error('Owner confirmation failed');
    return response.json() as Promise<Record<string, unknown>>;
}

/** Backend is authoritative; mutations refresh the same hydrated access query used by every route. */
export function useSuperuserStepUp() {
    const client = useQueryClient();
    const refreshAccess = async () => {
        await client.invalidateQueries({ queryKey: accessQueryKey });
        return client.fetchQuery({ ...accessQueryOptions(), staleTime: 0 });
    };
    const start = useMutation({
        mutationKey: ['account', 'superuser-stepup'],
        mutationFn: async ({ scopes, singleUse }: { scopes: readonly OwnerSuperuserScope[]; singleUse: boolean }) => {
            const result = await ownerAction('stepup-start', {
                scopes: JSON.stringify(scopes),
                singleUse: String(singleUse),
            });
            if (typeof result.challengeId !== 'string') throw new Error('Invalid challenge');
            return result.challengeId;
        },
    });
    const complete = useMutation({
        mutationKey: ['account', 'superuser-stepup'],
        mutationFn: async ({ challengeId, code }: { challengeId: string; code: string }) => {
            await ownerAction('stepup-complete', { challengeId, code });
            await refreshAccess();
        },
    });
    const revoke = useMutation({
        mutationFn: async () => {
            await ownerAction('stepup-revoke');
            await refreshAccess();
        },
    });
    return { start, complete, revoke, refreshAccess };
}
