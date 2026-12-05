import { WebReporterProfile_UpdateRequest_Schema } from '@iron-bro/contracts/api';

/**
 * Explicit update semantics: absent keys mean PRESERVE stored values.
 * Clearing a redacted PII field requires its own checked clear control.
 */
export function parseIdentityUpdate(form: FormData) {
    const payload: Record<string, unknown> = {};
    for (const key of ['firstName', 'lastName', 'linkedinId'] as const) {
        const raw = form.get(key);
        const value = typeof raw === 'string' ? raw.trim() : '';
        const clear = form.get('clear_' + key) === 'on';
        if (value && clear) throw new Error('Choose edit or clear, not both');
        if (clear) payload[key] = null;
        else if (value) payload[key] = value;
    }
    const rawVisibility = form.get('showOnLeaderboard');
    if (rawVisibility === 'true' || rawVisibility === 'false') {
        payload.showOnLeaderboard = rawVisibility === 'true';
    }
    if (!Object.keys(payload).length) throw new Error('No identity changes selected');
    if (form.get('consentToPersonalAttribution') !== 'on') {
        throw new Error('Acknowledgement required');
    }
    payload.consentToPersonalAttribution = true;
    return WebReporterProfile_UpdateRequest_Schema.parse(payload);
}
