'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
    ListOwnedSignalSets_Output_Schema,
    SaveOwnedSignalSet_Input_Schema,
    SaveOwnedSignalSet_Output_Schema,
    WebAccess_Output_Schema,
} from '@iron-bro/contracts/api';
import { OWNER_COOKIE } from '../../api/auth/_lib/session';
import { reviewWebFetch, parseReviewWebResponse } from '../../reviews/_lib/api';

type SetChoice = { id: string; name: string; editable: boolean };
type ListResult = { sets: SetChoice[]; error?: string };
type AddResult = { name: string; alreadyAdded: boolean } | { error: string };

async function hasOwnerSession() {
    return Boolean((await cookies()).get(OWNER_COOKIE)?.value);
}

/** Load only owner-scoped choices, using the existing bounded listing endpoint. */
export async function listSignalSetChoices(): Promise<ListResult> {
    if (!(await hasOwnerSession())) return { sets: [], error: 'Sign in to manage your signal sets.' };
    try {
        const accessResponse = await reviewWebFetch('/api/web/access');
        if (!accessResponse.ok) return { sets: [], error: 'Could not load your account access.' };
        const access = await parseReviewWebResponse(accessResponse, WebAccess_Output_Schema);
        const choices = new Map<string, SetChoice>();
        const limit = 24;
        for (let page = 1; page <= 10000; page++) {
            const response = await reviewWebFetch(`/api/web/owned-sets?limit=${limit}&page=${page}`);
            if (!response.ok) return { sets: [], error: 'Could not load your signal sets.' };
            const { sets, totalCount } = await parseReviewWebResponse(response, ListOwnedSignalSets_Output_Schema);
            for (const set of sets) {
                choices.set(set.id, {
                    id: set.id,
                    name: set.name,
                    editable: set.visibility === 'public' || access.capabilities['private-set:write'] === true,
                });
            }
            if (page * limit >= totalCount || !sets.length)
                return { sets: [...choices.values()].sort((a, b) => a.name.localeCompare(b.name)) };
        }
        return { sets: [], error: 'Could not load all your signal sets.' };
    } catch {
        return { sets: [], error: 'Could not load your signal sets.' };
    }
}

/** Append with optimistic revision checks; never overwrite a concurrent membership change. */
export async function addSignalToOwnedSet(setId: string, signalId: string): Promise<AddResult> {
    if (!(await hasOwnerSession())) return { error: 'Sign in to manage your signal sets.' };
    if (!z.uuid().safeParse(setId).success || !z.uuid().safeParse(signalId).success)
        return { error: 'Invalid signal or signal set.' };
    try {
        for (let attempt = 0; attempt < 3; attempt++) {
            const detail = await reviewWebFetch(`/api/web/owned-sets?setId=${encodeURIComponent(setId)}`);
            if (detail.status === 404) return { error: 'This signal set no longer exists.' };
            if (!detail.ok) return { error: 'Could not load the signal set.' };
            const { sets } = await parseReviewWebResponse(detail, ListOwnedSignalSets_Output_Schema);
            const set = sets[0];
            if (!set || set.id !== setId || !set.signalIds) return { error: 'Could not load the signal set.' };
            if (set.signalIds.includes(signalId)) return { name: set.name, alreadyAdded: true };

            const body = SaveOwnedSignalSet_Input_Schema.safeParse({
                setId,
                expectedRevision: set.revision,
                name: set.name,
                description: set.description,
                visibility: set.visibility,
                signalIds: [...set.signalIds, signalId],
            });
            if (!body.success) return { error: 'This signal set cannot accept more signals.' };
            const response = await reviewWebFetch('/api/web/owned-sets', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(body.data),
            });
            if (response.status === 409) {
                const payload: unknown = await response.json().catch(() => null);
                if (z.object({ code: z.literal('STALE_SET_REVISION') }).safeParse(payload).success) continue;
            }
            if (response.status === 403) return { error: 'Editing this set requires The High Ground.' };
            if (!response.ok) return { error: 'Could not add the signal to this set.' };
            const saved = await parseReviewWebResponse(response, SaveOwnedSignalSet_Output_Schema);
            revalidatePath('/reviews/sets');
            revalidatePath(`/reviews/sets/${setId}`);
            revalidatePath('/sets');
            if (saved.set.slug) revalidatePath(`/sets/${saved.set.slug}`);
            return { name: saved.set.name, alreadyAdded: false };
        }
        return { error: 'This set changed concurrently. Please try again.' };
    } catch {
        return { error: 'Could not add the signal to this set.' };
    }
}
