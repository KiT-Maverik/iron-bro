/**
 * Defense in depth for user-submitted free-form report values. A best-effort
 * screen is not PII detection or an anonymity guarantee; callers must avoid
 * transmitting identifying or proprietary data in the first place.
 */
export function containsLikelyPrivateContent(value: string, kind: 'technology' | 'note' = 'note'): boolean {
    // Public scoped package names (including unknown packages) remain reportable.
    // Agents must still omit private package scopes; the heuristic cannot prove
    // whether an unrecognized name is safe to share.
    const publicPackage =
        kind === 'technology' &&
        /^@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/i.test(value) &&
        !/(internal|private|confidential|secret|corp|company)/i.test(value);
    return [
        /(?:https?:\/\/|ftp:\/\/|www\.)/i,
        /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
        !publicPackage && /[/\\]/.test(value),
        /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[a-z0-9]{20,}|sk-[a-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[a-z0-9._-]{20,})/i,
        /(?:^|\s)(?:company|organisation|organization|repository|repo|project|client|customer|tenant|workspace|hostname)\s*[:=#]\s*\S+/i,
        /\b(?:mcp__[a-z0-9_]+|get_signals|get_pending_signals|next_batch|create_web_login_code)\b/i,
        /(?:\x60{3}|<\/?[a-z][^>]*>|[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069])/i,
        /\b(?:import|export|function|class|const|let|var|SELECT|INSERT|UPDATE)\b[^\n]{0,80}[{;=]/i,
        /[A-Za-z0-9_-]{48,}/,
    ].some((pattern) => (typeof pattern === 'boolean' ? pattern : pattern.test(value)));
}
