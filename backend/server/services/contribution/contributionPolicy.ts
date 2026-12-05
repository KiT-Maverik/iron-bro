/**
 * Iron Bro 2.0 contribution entitlement clock.
 *
 * The database-backed service introduced later in this PR must call these
 * pure functions using a server-validated, durable report/close event time.
 * A repeated event must never extend an account's restriction again.
 */
export const CONTRIBUTION_RESTRICTION_HOURS = 24;
const RESTRICTION_DURATION_MS = CONTRIBUTION_RESTRICTION_HOURS * 60 * 60 * 1000;

export type ContributionAccessMode = 'the-high-ground' | 'anakin-slop-walker';

/** Expired restrictions have no effect, even before background cleanup. */
export function getContributionAccessMode(
    expiresAt: Date | null | undefined,
    now: Date,
): ContributionAccessMode {
    if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid current time');
    if (expiresAt && !Number.isFinite(expiresAt.getTime())) throw new RangeError('Invalid restriction expiry');
    return expiresAt && expiresAt.getTime() > now.getTime() ? 'anakin-slop-walker' : 'the-high-ground';
}

/**
 * The same persisted event time yields the same expiry on retry, while a later
 * independent event can extend it. The service must enforce event-once writes
 * transactionally; a caller must never use a fresh retry timestamp.
 */
export function extendContributionRestriction(
    currentExpiresAt: Date | null | undefined,
    eventAt: Date,
): Date {
    const eventMs = eventAt.getTime();
    if (!Number.isFinite(eventMs)) throw new RangeError('Invalid contribution event timestamp');
    const currentMs = currentExpiresAt?.getTime() ?? Number.NEGATIVE_INFINITY;
    if (Number.isNaN(currentMs)) throw new RangeError('Invalid existing restriction expiry');
    return new Date(Math.max(currentMs, eventMs + RESTRICTION_DURATION_MS));
}
