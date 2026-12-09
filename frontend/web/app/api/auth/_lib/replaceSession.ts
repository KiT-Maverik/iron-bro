/**
 * The backend minted the replacement already. Fail closed on ANY old-session logout
 * failure, and best-effort revoke the replacement so it cannot be orphaned.
 * Cookies are installed by the caller only after this function returns.
 */
export type SessionSwitch = {
    ownerToken?: string;
    agentToken?: string;
    nextToken: string;
    nextScope: 'human' | 'agent';
};
export type RevokeBackend = (path: string, body: unknown, token: string) => Promise<Pick<Response, 'ok'>>;

const ownerLogout = '/api/web/owner/logout';
const agentLogout = '/api/web/agent/logout';

export async function revokeBeforeSessionSwitch(session: SessionSwitch, backend: RevokeBackend): Promise<void> {
    const revoke = (path: string, token: string) => backend(path, {}, token);
    const previous = [
        ...(session.ownerToken && !(session.nextScope === 'human' && session.ownerToken === session.nextToken)
            ? [{ path: ownerLogout, token: session.ownerToken }]
            : []),
        ...(session.agentToken && !(session.nextScope === 'agent' && session.agentToken === session.nextToken)
            ? [{ path: agentLogout, token: session.agentToken }]
            : []),
    ];
    if (previous.length === 0) return;
    const outcomes = await Promise.allSettled(previous.map(({ path, token }) => revoke(path, token)));
    if (outcomes.every((result) => result.status === 'fulfilled' && result.value.ok)) return;

    // Cleanup must not mask the failed session switch. Even if this fails, the
    // replacement is never written into an HttpOnly cookie or returned to JS.
    const newPath = session.nextScope === 'human' ? ownerLogout : agentLogout;
    await revoke(newPath, session.nextToken).catch(() => null);
    throw new Error('SESSION_SWITCH_REVOKE_FAILED');
}
