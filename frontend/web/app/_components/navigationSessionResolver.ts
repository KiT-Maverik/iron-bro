import type { NavigationIdentity } from './navigationState';

/**
 * Start every available verification concurrently, but do not return an agent
 * identity until the human result has settled. A valid owner always wins,
 * including when its backend request is slower than the agent request.
 *
 * Never cache a verification across HTTP requests: tokens can be revoked.
 */
export async function resolveNavigationIdentity(
    tokens: { human?: string; agent?: string },
    verify: (kind: 'human' | 'agent', token: string) => Promise<boolean>,
): Promise<NavigationIdentity> {
    if (!tokens.human && !tokens.agent) return 'anonymous';

    const checked = (kind: 'human' | 'agent', token: string | undefined): Promise<boolean> =>
        token
            ? Promise.resolve()
                  .then(() => verify(kind, token))
                  .catch(() => false)
            : Promise.resolve(false);

    // Kick off both checks before awaiting either: no 3 + 3-second waterfall.
    const human = checked('human', tokens.human);
    const agent = checked('agent', tokens.agent);

    if (await human) return 'human';
    return (await agent) ? 'agent' : 'anonymous';
}
