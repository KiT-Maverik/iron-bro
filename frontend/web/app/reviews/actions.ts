'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { WebReviewSharing_Output_Schema } from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from './_lib/api';

const idSchema = z.uuid();
const text = (data: FormData, name: string): string => String(data.get(name) ?? '').trim();
const optional = (value: string) => value || undefined;
const commaValues = (value: string): string[] =>
    value
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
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
        const value = text(form, facet);
        if (value.toLowerCase() === 'withheld') projectContext[facet] = 'withheld';
        else if (value) projectContext[facet] = commaValues(value);
    }
    const styles = commaValues(text(form, 'architectureStyles'));
    const category = optional(text(form, 'category'));
    const area = optional(text(form, 'area'));
    const setId = optional(text(form, 'setId'));
    const defaultMode = optional(text(form, 'defaultMode'));
    const batchSize = optional(text(form, 'defaultBatchSize'));
    const body = {
        ...(profileId ? { profileId, expectedRevision: revision } : {}),
        name: text(form, 'name'),
        description: optional(text(form, 'description')) ?? null,
        config: {
            ...(category ? { category } : {}),
            ...(area ? { area } : {}),
            ...(setId ? { setId } : {}),
            ...(styles.length ? { architectureStyles: styles } : {}),
            ...(Object.keys(projectContext).length ? { projectContext } : {}),
            ...(defaultMode ? { defaultMode } : {}),
            ...(batchSize ? { defaultBatchSize: Number(batchSize) } : {}),
        },
    };
    const response = await callMutation('/api/web/profiles', 'POST', body);
    if (!response.ok) {
        redirect(
            profileId
                ? `/reviews/profiles?profileId=${encodeURIComponent(profileId)}&error=save`
                : '/reviews/profiles/create?error=save',
        );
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
    if (!response.ok) redirect('/reviews/sets?error=delete');
    revalidatePath('/reviews/sets');
    redirect('/reviews/sets');
}

/** One authenticated owner action handles private and public (Community) sets. */
export async function saveOwnedSignalSet(form: FormData): Promise<void> {
    const setId = optional(text(form, 'setId'));
    const visibility = text(form, 'visibility');
    if (visibility !== 'private' && visibility !== 'public') redirect('/reviews/sets?error=visibility');
    const signalIds = text(form, 'signalIds')
        .split(/\r?\n/)
        .map((id) => id.trim())
        .filter(Boolean);
    const response = await callMutation('/api/web/owned-sets', 'POST', {
        ...(setId ? { setId, expectedRevision: Number(text(form, 'revision')) } : {}),
        visibility,
        name: text(form, 'name'),
        description: optional(text(form, 'description')) ?? null,
        signalIds,
    });
    if (!response.ok) redirect('/reviews/sets?error=save');
    revalidatePath('/reviews/sets');
    revalidatePath('/sets');
    redirect('/reviews/sets');
}
export async function deleteOwnedSignalSet(form: FormData): Promise<void> {
    const setId = requireOrigin(getId(form, 'setId'), '/reviews/sets');
    const response = await callMutation(`/api/web/owned-sets/${setId}`, 'DELETE');
    if (!response.ok) redirect('/reviews/sets?error=delete');
    revalidatePath('/reviews/sets');
    revalidatePath('/sets');
    redirect('/reviews/sets');
}
