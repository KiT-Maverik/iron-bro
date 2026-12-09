import type { NavigationIdentity } from './navigationState';

/**
 * Pure session preference policy, kept separate from Next cookies/fetch for
 * deterministic tests. A valid owner session takes precedence; a stale owner
 * cookie never authenticates a limited agent as an owner.
 */
export async function resolveNavigationIdentity(
    tokens: { human?: string; agent?: string },
    verify: (kind: 'human' | 'agent', token: string) => Promise<boolean>,
): Promise<NavigationIdentity> {
    if (tokens.human) {
        try {
            if (await verify('human', tokens.human)) return 'human';
        } catch {
            /* fail closed */
        }
    }
    if (tokens.agent) {
        try {
            if (await verify('agent', tokens.agent)) return 'agent';
        } catch {
            /* fail closed */
        }
    }
    return 'anonymous';
}
