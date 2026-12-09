/**
 * Presentation-only identity. The verified principal must come from Child 4's
 * server-side session lookup; never derive an owner state from localStorage,
 * a public account identifier or mere possession of an ibak_ key.
 */
export type NavigationIdentity = 'anonymous' | 'human' | 'agent';

export function navigationActions(identity: NavigationIdentity) {
    if (identity === 'human') {
        return { showLogin: false, showSignup: false, showDonate: true, accountHref: '/account' } as const;
    }
    if (identity === 'agent') {
        // Limited agent sessions must never be sent to owner-only settings.
        return { showLogin: false, showSignup: false, showDonate: true, accountHref: '/account/agent' } as const;
    }
    return { showLogin: true, showSignup: true, showDonate: false, accountHref: null } as const;
}

/** Only a positive response from the trusted Child 4 backend authenticates UI state. */
export function identityFromSessionResponse(payload: unknown): NavigationIdentity {
    if (!payload || typeof payload !== 'object' || !('principalType' in payload) || !('authenticated' in payload) || payload.authenticated !== true) return 'anonymous';
    const principalType = payload.principalType;
    return principalType === 'human' || principalType === 'agent' ? principalType : 'anonymous';
}
