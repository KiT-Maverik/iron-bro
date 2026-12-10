/** Server-verified presentation identity; never infer it from an ibak_ key. */
export type NavigationIdentity = 'anonymous' | 'human' | 'agent';

export function navigationActions(identity: NavigationIdentity) {
    if (identity === 'human') {
        return { showLogin: false, showSignup: false, showDonate: true, accountHref: '/account/ironbros' } as const;
    }
    if (identity === 'agent') {
        return { showLogin: false, showSignup: false, showDonate: true, accountHref: '/my-ironbro' } as const;
    }
    return { showLogin: true, showSignup: true, showDonate: false, accountHref: null } as const;
}

/**
 * #248 protects these endpoints independently and replies with type='human'
 * or type='agent'. Reject a missing/wrong typed or incomplete response.
 */
export function identityFromSessionResponse(payload: unknown, expected: 'human' | 'agent'): NavigationIdentity {
    if (!payload || typeof payload !== 'object' || !('type' in payload)) return 'anonymous';
    if (
        expected === 'human' &&
        payload.type === 'human' &&
        'email' in payload &&
        typeof payload.email === 'string' &&
        'ironbros' in payload &&
        Array.isArray(payload.ironbros)
    )
        return 'human';
    if (
        expected === 'agent' &&
        payload.type === 'agent' &&
        'ironbroId' in payload &&
        typeof payload.ironbroId === 'string' &&
        'username' in payload &&
        typeof payload.username === 'string'
    )
        return 'agent';
    return 'anonymous';
}
