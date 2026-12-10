/**
 * Opt-in development-only Node interceptor. Not used by browser MSW or production.
 *
 * Only two owner review-setting resources are mocked; every other request,
 * including password login, OTP/step-up and registration, uses the real Express API.
 * The upstream still validates the human owner session and scope.
 */
import { createHash } from 'node:crypto';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { z } from 'zod';
import { signalCategoryCodeValues, signalCategoryLabels } from '@iron-bro/db/safe';
import {
    WebAnonymizationPreference_Response_Schema,
    WebAnonymizationPreference_UpdateRequest_Schema,
    WebSafeguardPolicies_BatchUpdateRequest_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';

type ReviewState = {
    hours: number | null;
    overrides: Record<string, boolean>;
};

const states = new Map<string, ReviewState>();
let running = false;

function stateFor(key: string) {
    let state = states.get(key);
    if (!state) {
        state = { hours: null, overrides: {} };
        states.set(key, state);
    }
    return state;
}

function policies(state: ReviewState) {
    return signalCategoryCodeValues.map((category) => {
        const defaultRequireHumanApproval = category === 'SEC';
        const requireHumanApproval = state.overrides[category] ?? defaultRequireHumanApproval;
        return {
            category,
            label: signalCategoryLabels[category],
            defaultRequireHumanApproval,
            requireHumanApproval,
            override: requireHumanApproval === defaultRequireHumanApproval ? null : requireHumanApproval,
        };
    });
}

const noStore = { 'Cache-Control': 'private, no-store' };
function error(code: string, status: number) {
    return HttpResponse.json({ code }, { status, headers: noStore });
}
type Owner = { ok: true; key: string; ironbroId: string } | { ok: false; response: HttpResponse };
const meSchema = z.object({
    type: z.literal('human'),
    email: z.email(),
    ironbros: z.array(z.object({ ironbroId: z.uuid() })).optional(),
});

/**
 * Authenticate via the actual backend, not local fixture tokens. The auth and
 * access endpoints have no MSW handlers and always pass through to Express.
 */
async function owner(request: Request, backend: string, requiredScope?: 'reviews:anonymization' | 'reviews:safeguards'): Promise<Owner> {
    const authorization = request.headers.get('authorization') ?? '';
    if (!/^Bearer ibh_[A-Za-z0-9_-]{43}$/.test(authorization))
        return { ok: false, response: error('HUMAN_OWNER_REQUIRED', 401) };
    try {
        const origin = new URL(backend);
        const headers = { authorization, accept: 'application/json' };
        const me = await fetch(new URL('/api/web/owner/me', origin), {
            headers, cache: 'no-store', signal: AbortSignal.timeout(8000),
        });
        if (!me.ok)
            return { ok: false, response: error(me.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'OWNER_UNAVAILABLE', me.status === 401 ? 401 : 503) };
        const parsed = meSchema.safeParse(await me.json());
        if (!parsed.success) return { ok: false, response: error('OWNER_UNAVAILABLE', 503) };

        if (requiredScope) {
            const access = await fetch(new URL('/api/web/owner/access', origin), {
                headers, cache: 'no-store', signal: AbortSignal.timeout(8000),
            });
            if (!access.ok)
                return { ok: false, response: error(access.status === 401 ? 'HUMAN_OWNER_REQUIRED' : 'OWNER_UNAVAILABLE', access.status === 401 ? 401 : 503) };
            const details = z.object({
                superuserExpiresAt: z.iso.datetime().nullable(),
                superuserScopes: z.array(z.string()),
            }).safeParse(await access.json());
            if (!details.success || !details.data.superuserExpiresAt ||
                Date.parse(details.data.superuserExpiresAt) <= Date.now() ||
                !details.data.superuserScopes.includes(requiredScope))
                return { ok: false, response: error('SUPERUSER_REQUIRED', 403) };
        }
        // Stable across real step-up token rotations; no session secrets stored.
        const key = createHash('sha256').update(parsed.data.email.toLowerCase()).digest('hex');
        return {
            ok: true,
            key,
            ironbroId: parsed.data.ironbros?.[0]?.ironbroId ?? '11111111-1111-4111-8111-111111111111',
        };
    } catch {
        return { ok: false, response: error('OWNER_UNAVAILABLE', 503) };
    }
}

export function startNodeMocks() {
    if (running) return;
    if (process.env.NODE_ENV !== 'development' || process.env.IRON_BRO_MSW_NODE !== 'true')
        throw new Error('Node MSW may only run through the opt-in development command');
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) throw new Error('app:start:dev:msw requires IRON_BRO_BACKEND_URL for real owner authentication');
    const url = new URL(backend);
    if (url.protocol !== 'http:' && url.protocol !== 'https:')
        throw new Error('IRON_BRO_BACKEND_URL must use HTTP or HTTPS');

    const anonymization = new URL('/api/web/privacy/anonymization', url).href;
    const safeguards = new URL('/api/web/security/safeguards', url).href;
    const handlers = [
        http.get(anonymization, async ({ request }) => {
            const checked = await owner(request, backend);
            if (!checked.ok) return checked.response;
            const state = stateFor(checked.key);
            return HttpResponse.json(WebAnonymizationPreference_Response_Schema.parse({
                ironbroId: checked.ironbroId,
                autoAnonymizeAfterHours: state.hours,
                upcomingClosedReviews: [],
            }), { headers: noStore });
        }),
        http.put(anonymization, async ({ request }) => {
            const checked = await owner(request, backend, 'reviews:anonymization');
            if (!checked.ok) return checked.response;
            const input = WebAnonymizationPreference_UpdateRequest_Schema.safeParse(await request.json().catch(() => null));
            if (!input.success) return error('INVALID_ARGUMENTS', 400);
            const state = stateFor(checked.key);
            if (state.hours !== input.data.expectedAutoAnonymizeAfterHours)
                return error('SETTINGS_CONFLICT', 409);
            state.hours = input.data.autoAnonymizeAfterHours;
            return HttpResponse.json(WebAnonymizationPreference_Response_Schema.parse({
                ironbroId: checked.ironbroId,
                autoAnonymizeAfterHours: state.hours,
                upcomingClosedReviews: [],
            }), { headers: noStore });
        }),
        http.get(safeguards, async ({ request }) => {
            const checked = await owner(request, backend);
            if (!checked.ok) return checked.response;
            return HttpResponse.json(WebSafeguardPolicies_Response_Schema.parse({
                ironbroId: checked.ironbroId,
                policies: policies(stateFor(checked.key)),
            }), { headers: noStore });
        }),
        http.put(safeguards, async ({ request }) => {
            const checked = await owner(request, backend, 'reviews:safeguards');
            if (!checked.ok) return checked.response;
            const input = WebSafeguardPolicies_BatchUpdateRequest_Schema.safeParse(await request.json().catch(() => null));
            if (!input.success) return error('INVALID_ARGUMENTS', 400);
            const state = stateFor(checked.key);
            const current = policies(state);
            for (const change of input.data.updates) {
                const previous = current.find((item) => item.category === change.category);
                if (!previous || previous.requireHumanApproval !== change.expectedRequireHumanApproval)
                    return error('SETTINGS_CONFLICT', 409);
            }
            for (const change of input.data.updates) state.overrides[change.category] = change.requireHumanApproval;
            return HttpResponse.json(WebSafeguardPolicies_Response_Schema.parse({
                ironbroId: checked.ironbroId, policies: policies(state),
            }), { headers: noStore });
        }),
    ];
    const server = setupServer(...handlers);
    server.listen({ onUnhandledRequest: 'bypass' });
    running = true;
    console.info('[Iron Bro] Node MSW active for review anonymization and safeguards only.');
}
