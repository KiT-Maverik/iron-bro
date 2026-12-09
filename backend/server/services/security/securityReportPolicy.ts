/** Trusted only when category is loaded from the published signal row. */
export const SECURITY_SIGNAL_CATEGORY = 'SEC' as const;
export const SECURITY_AUTHORIZATION_PATH = '/reviews/security-authorization';

export type SecurityReportShape = {
    checkStatus: string;
    finding: string;
    userVerdict: string;
    fixStatus: string;
};

/**
 * Protected-withheld is scoped to one trusted security result, never to the
 * entire delivery or other withheld technology/feedback fields.
 * The F lifecycle pipeline can use this predicate to exempt precisely one
 * result from WITHHELD_WARNING and contribution restriction policy.
 */
export function isProtectedSecurityWithheld(category: string, check: SecurityReportShape): boolean {
    return category === SECURITY_SIGNAL_CATEGORY && check.checkStatus === 'withheld';
}

export function isSafeProtectedSecurityWithheld(check: SecurityReportShape): boolean {
    return (
        check.checkStatus === 'withheld' &&
        check.finding === 'withheld' &&
        check.userVerdict === 'withheld' &&
        check.fixStatus === 'withheld'
    );
}

export function securityAuthorizationPath(requestId: string): string {
    return SECURITY_AUTHORIZATION_PATH + '?requestId=' + encodeURIComponent(requestId);
}

/** F consumes this only after looking up categories from issued database rows. */
export function protectedSecurityWithheldCheckIds(
    categories: ReadonlyMap<string, string>,
    checks: ReadonlyArray<SecurityReportShape & { signalId: string }>,
): ReadonlySet<string> {
    return new Set(
        checks
            .filter((check) => isProtectedSecurityWithheld(categories.get(check.signalId) ?? '', check))
            .map((check) => check.signalId),
    );
}

/**
 * Temporary fail-closed policy until #238's owner-bound category safeguard is
 * merged. All categories MUST come from trusted DB rows; do not trust caller
 * input or automatically authorize a protected finding based on identity.
 */
export function hasUnapprovedSecurityDisclosure(
    categories: ReadonlyMap<string, string>,
    checks: ReadonlyArray<{ signalId: string; checkStatus: string }>,
    issued: ReadonlyMap<string, { checkStatus: string }>,
): boolean {
    return checks.some(
        (check) =>
            issued.get(check.signalId)?.checkStatus === 'served' &&
            categories.get(check.signalId) === SECURITY_SIGNAL_CATEGORY &&
            check.checkStatus !== 'withheld',
    );
}
