'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { WebReviewSharing_Output_Schema, SaveOwnedSignalSet_Input_Schema } from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from './_lib/api';

const idSchema = z.uuid();
const text = (data: FormData, name: string): string => String(data.get(name) ?? '').trim();
const optional = (value: string) => value || undefined;
const getId = (data: FormData, key: string) => idSchema.safeParse(text(data, key)).data;
const requireOrigin = (id: string | undefined, path: string) => {
    if (!id) redirect(`${path}?error=invalid`);
    return id;
};

async function callMutation(path: string, method: 'POST' | 'PATCH' | 'DELETE', data?: object): Promise<Response> {
    return reviewWebFetch(path, {
        method,
        headers: { 'content-type': 'application/json' },
        body: data === undefined ? '{}' : JSON.stringify(data),
    });
}

export async function renameReview(form: FormData): Promise<void> {
    const id = requireOrigin(getId(form, 'id'), '/reviews');
    const body = {
        name: optional(text(form, 'name')) ?? null,
        description: optional(text(form, 'description')) ?? null,
    };
    const response = await callMutation(`/api/web/reviews/${id}`, 'PATCH', body);
    if (!response.ok) redirect(`/reviews/${id}?error=save`);
    revalidatePath(`/reviews/${id}`);
    redirect(`/reviews/${id}`);
}
async function reviewFailureCode(response: Response): Promise<string | null> {
    try {
        const parsed = z
            .object({ code: z.string() })
            .passthrough()
            .safeParse(await response.json());
        return parsed.success ? parsed.data.code : null;
    } catch {
        return null;
    }
}

export async function completeReview(form: FormData): Promise<void> {
    const id = requireOrigin(getId(form, 'id'), '/reviews');
    const response = await callMutation(`/api/web/reviews/${id}/complete`, 'POST');
    if (!response.ok) {
        const code = await reviewFailureCode(response);
        redirect(`/reviews/${id}?notice=${code === 'REPORT_REQUIRED' ? 'report-required' : 'complete-error'}`);
    }
    revalidatePath(`/reviews/${id}`);
    redirect(`/reviews/${id}`);
}

/**
 * The UUID comes from the rendered owner form and survives a transport retry.
 * A new deliberate form submission must use a new UUID after the server warning.
 */
export async function requestEarlyClose(form: FormData): Promise<void> {
    const id = requireOrigin(getId(form, 'id'), '/reviews');
    const key = getId(form, 'idempotencyKey');
    if (!key) redirect(`/reviews/${id}?notice=invalid-close`);
    const response = await callMutation(`/api/web/reviews/${id}/close`, 'POST', { idempotencyKey: key });
    if (!response.ok) {
        const code = await reviewFailureCode(response);
        const notice =
            code === 'CLOSE_WARNING' ? 'close-warning' : code === 'REPORT_REQUIRED' ? 'report-required' : 'close-error';
        redirect(`/reviews/${id}?notice=${notice}`);
    }
    revalidatePath(`/reviews/${id}`);
    revalidatePath('/reviews');
    redirect(`/reviews/${id}?notice=close-result`);
}
export type SharingState = { sharePath: string | null; error: string | null };
export async function changeSharing(_state: SharingState, form: FormData): Promise<SharingState> {
    const id = getId(form, 'id');
    const action = text(form, 'sharingAction');
    if (!id || !['enable', 'rotate', 'disable'].includes(action))
        return { sharePath: null, error: 'Invalid sharing request' };
    try {
        const response = await callMutation(`/api/web/reviews/${id}/share`, 'POST', { action });
        if (!response.ok) return { sharePath: null, error: 'Sharing change was not authorized' };
        const result = await parseReviewWebResponse(response, WebReviewSharing_Output_Schema);
        revalidatePath(`/reviews/${id}`);
        return { sharePath: result.sharePath, error: null };
    } catch {
        return { sharePath: null, error: 'Sharing service unavailable' };
    }
}

export async function saveReviewProfile(form: FormData): Promise<void> {
    const profileId = optional(text(form, 'profileId'));
    const revision = Number(text(form, 'revision'));
    const projectContext: Record<string, string[] | 'withheld'> = {};
    for (const facet of ['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments']) {
        const values = form.getAll(facet).map((value) => String(value).trim()).filter(Boolean);
        if (values.length === 1 && values[0].toLowerCase() === 'withheld')
            projectContext[facet] = 'withheld';
        else if (values.length)
            projectContext[facet] = values;
    }
    const styles = form.getAll('architectureStyles').map((value) => String(value).trim()).filter(Boolean);
    const categories = form.getAll('categories').map(String);
    const areas = form.getAll('areas').map(String);
    const setIds = form.getAll('setIds').map(String);
    const defaultMode = optional(text(form, 'defaultMode'));
    const batchSize = optional(text(form, 'defaultBatchSize'));
    const body = {
        ...(profileId ? { profileId, expectedRevision: revision } : {}),
        name: text(form, 'name'),
        description: optional(text(form, 'description')) ?? null,
        config: {
            ...(categories.length ? { categories } : {}),
            ...(areas.length ? { areas } : {}),
            ...(setIds.length ? { setIds } : {}),
            ...(styles.length ? { architectureStyles: styles } : {}),
            ...(Object.keys(projectContext).length ? { projectContext } : {}),
            ...(defaultMode ? { defaultMode } : {}),
            ...(batchSize ? { defaultBatchSize: Number(batchSize) } : {}),
        },
    };
    const response = await callMutation('/api/web/profiles', 'POST', body);
    if (!response.ok) {
        redirect(profileId
            ? `/reviews/profiles?profileId=${encodeURIComponent(profileId)}&error=save`
            : '/reviews/profiles/create?error=save');
    }
    revalidatePath('/reviews/profiles');
    redirect('/reviews/profiles');
}

export async function savePrivateSet(form: FormData): Promise<void> {
    const setId = optional(text(form, 'setId'));
    const revision = Number(text(form, 'revision'));
    const signalIds = text(form, 'signalIds')
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
    const response = await callMutation('/api/web/private-sets', 'POST', {
        ...(setId ? { setId, expectedRevision: revision } : {}),
        name: text(form, 'name'),
        description: optional(text(form, 'description')) ?? null,
        signalIds,
    });
    if (!response.ok) redirect('/reviews/sets?error=save');
    revalidatePath('/reviews/sets');
    redirect('/reviews/sets');
}
export async function deletePrivateSet(form: FormData): Promise<void> {
    const setId = requireOrigin(getId(form, 'setId'), '/reviews/sets');
    const response = await callMutation(`/api/web/private-sets/${setId}`, 'DELETE');
    if (!response.ok) redirect(response.status === 409 ? '/reviews/sets?error=in-use' : '/reviews/sets?error=delete');
    revalidatePath('/reviews/sets');
    redirect('/reviews/sets');
}

/** Errors remain in the open editor: a failed save must never discard the owner's draft. */
export type SaveOwnedSignalSetState = { error: string | null };
export async function saveOwnedSignalSet(
    _previous: SaveOwnedSignalSetState,
    form: FormData,
): Promise<SaveOwnedSignalSetState> {
    const setId = optional(text(form, 'setId'));
    const body = {
        ...(setId ? { setId, expectedRevision: Number(text(form, 'revision')) } : {}),
        visibility: text(form, 'visibility'),
        name: text(form, 'name'),
        description: optional(text(form, 'description')) ?? null,
        signalIds: text(form, 'signalIds')
            .split(/\r?\n/)
            .map((id) => id.trim())
            .filter(Boolean),
    };
    const validation = SaveOwnedSignalSet_Input_Schema.safeParse(body);
    if (!validation.success) return { error: 'Check the name, description and signal IDs before saving.' };
    const response = await callMutation('/api/web/owned-sets', 'POST', validation.data);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok) {
        const code = await reviewFailureCode(response);
        const message: Record<string, string> = {
            SIGNAL_SET_IN_USE: 'This public set is referenced by another Review Profile and cannot be made private.',
            SIGNAL_SET_NAME_CONFLICT: 'You already have a signal set with this name.',
            STALE_SET_REVISION: 'This set was modified elsewhere. Reload and try again.',
            SIGNAL_SET_NOT_FOUND: 'This set is no longer available to edit.',
            UNKNOWN_SIGNAL: 'One or more signal IDs are not published or no longer exist.',
            CONTRIBUTION_RESTRICTED: 'Private set editing requires an active High Ground entitlement.',
            INVALID_ARGUMENTS: 'Check the name, description and signal IDs before saving.',
        };
        return { error: (code && message[code]) || 'Could not save the signal set. Please try again.' };
    }
    revalidatePath('/reviews/sets');
    revalidatePath('/sets');
    if (setId) {
        revalidatePath(`/reviews/sets/${setId}`);
        redirect(`/reviews/sets/${setId}`);
    }
    redirect('/reviews/sets');
}

export async function deleteOwnedSignalSet(form: FormData): Promise<void> {
    const setId = requireOrigin(getId(form, 'setId'), '/reviews/sets');
    const response = await callMutation(`/api/web/owned-sets/${setId}`, 'DELETE');
    if (!response.ok) redirect(response.status === 409 ? '/reviews/sets?error=in-use' : '/reviews/sets?error=delete');
    revalidatePath('/reviews/sets');
    revalidatePath('/sets');
    redirect('/reviews/sets');
}
