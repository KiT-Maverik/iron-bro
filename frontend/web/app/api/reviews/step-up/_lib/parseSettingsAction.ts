import {
    WebAnonymizationPreference_UpdateRequest_Schema,
    WebSafeguardPolicy_UpdateRequest_Schema,
    WebSafeguardPolicies_BatchUpdateRequest_Schema,
} from '@iron-bro/contracts/api';

const field = (data: FormData, name: string): string => {
    const raw = data.get(name);
    return typeof raw === 'string' ? raw.trim() : '';
};
const booleanField = (data: FormData, name: string): boolean => {
    const raw = field(data, name);
    if (raw !== 'true' && raw !== 'false') throw new Error('Invalid safeguard value');
    return raw === 'true';
};
const delayField = (data: FormData, name: string): number | null => {
    const raw = field(data, name);
    if (raw === 'off') return null;
    if (!/^(1|4|6|8|12|24|168|720)$/.test(raw)) throw new Error('Invalid anonymization delay');
    return Number(raw);
};

/** Normalize browser form input into the same strictly validated OTP payload as the API. */
export function parseSettingsAction(
    kind: string,
    data: FormData,
): {
    action: 'safeguard-update' | 'safeguards-update' | 'anonymization-update';
    payload: Record<string, unknown>;
} {
    if (kind === 'safeguard-update') {
        return {
            action: kind,
            payload: WebSafeguardPolicy_UpdateRequest_Schema.parse({
                category: field(data, 'category'),
                requireHumanApproval: booleanField(data, 'requireHumanApproval'),
                expectedRequireHumanApproval: booleanField(data, 'expectedRequireHumanApproval'),
            }),
        };
    }
    if (kind === 'safeguards-update') {
        const updates = field(data, 'updates');
        if (updates.length > 4096) throw new Error('Too many safeguard settings');
        return {
            action: kind,
            payload: WebSafeguardPolicies_BatchUpdateRequest_Schema.parse(JSON.parse(updates)),
        };
    }
    if (kind === 'anonymization-update') {
        return {
            action: kind,
            payload: WebAnonymizationPreference_UpdateRequest_Schema.parse({
                autoAnonymizeAfterHours: delayField(data, 'autoAnonymizeAfterHours'),
                expectedAutoAnonymizeAfterHours: delayField(data, 'expectedAutoAnonymizeAfterHours'),
            }),
        };
    }
    throw new Error('Unsupported settings action');
}
