import { z } from 'zod';
import {
    WebSafeguardPolicies_Response_Schema,
    WebAnonymizationPreference_Response_Schema,
} from '@iron-bro/contracts/api';

const verification = z.object({ stepUpToken: z.string().regex(/^ibhuman_[A-Za-z0-9_-]{43}$/) }).strict();

type Action = 'safeguard-update' | 'safeguards-update' | 'anonymization-update';
type AuthenticatedRequest = (path: string, init: RequestInit) => Promise<Response>;

/**
 * No policy write occurs unless the backend accepted this exact OTP challenge.
 * The backend must consume the one-time proof and revalidate owner/CAS atomically.
 */
export async function completeSettingsAction(
    action: Action,
    payload: Record<string, unknown>,
    challengeId: string,
    code: string,
    webFetch: AuthenticatedRequest,
): Promise<'safeguard-updated' | 'anonymization-updated' | null> {
    const verified = await webFetch('/api/web/security/step-up-verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ challengeId, code, action, payload }),
    });
    if (!verified.ok) return null; // Invalid/expired/replayed challenge: never issue a PUT.
    const { stepUpToken } = verification.parse(await verified.json());
    const path = action === 'anonymization-update' ? '/api/web/privacy/anonymization' : '/api/web/security/safeguards';
    const updated = await webFetch(path, {
        method: 'PUT',
        headers: { 'x-ironbro-human-stepup': stepUpToken, 'content-type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!updated.ok) return null; // Expired/used proof or stale CAS: no success redirect.
    const schema =
        action === 'anonymization-update'
            ? WebAnonymizationPreference_Response_Schema
            : WebSafeguardPolicies_Response_Schema;
    schema.parse(await updated.json());
    return action === 'anonymization-update' ? 'anonymization-updated' : 'safeguard-updated';
}
