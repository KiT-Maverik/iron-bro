import { CONTRIBUTION_CAPABILITIES } from '@iron-bro/contracts/mcp';
import type { ContributionAccessMode, ContributionCapability } from '@iron-bro/contracts/mcp';

export { CONTRIBUTION_CAPABILITIES } from '@iron-bro/contracts/mcp';
export type { ContributionAccessMode, ContributionCapability } from '@iron-bro/contracts/mcp';

/**
 * Canonical contribution policy — no scores, reporting quotas, paid bypasses
 * or permanent behavior history. An expired row never restricts entitlement.
 */
export const CONTRIBUTION_RESTRICTION_HOURS = 24;
const RESTRICTION_DURATION_MS = CONTRIBUTION_RESTRICTION_HOURS * 60 * 60 * 1000;

/**
 * Stable server capability identifiers consumed by the MCP, web and review
 * lifecycle integrations. Read/recovery and already-issued report obligations
 * remain available to both modes, including during a distributed review.
 */
export function contributionCapabilityAllowed(
    mode: ContributionAccessMode,
    capability: ContributionCapability,
): boolean {
    return mode === 'the-high-ground' || CONTRIBUTION_CAPABILITIES[capability];
}

export function contributionCapabilitiesFor(mode: ContributionAccessMode): Record<ContributionCapability, boolean> {
    return Object.fromEntries(
        (Object.keys(CONTRIBUTION_CAPABILITIES) as ContributionCapability[]).map((capability) => [
            capability,
            contributionCapabilityAllowed(mode, capability),
        ]),
    ) as Record<ContributionCapability, boolean>;
}

/** Expiry at the exact boundary is unrestricted, even before a cleanup job. */
export function getContributionAccessMode(expiresAt: Date | null | undefined, now: Date): ContributionAccessMode {
    if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid current time');
    if (expiresAt && !Number.isFinite(expiresAt.getTime())) throw new RangeError('Invalid restriction expiry');
    return expiresAt && expiresAt.getTime() > now.getTime() ? 'ainakin-slopwalker' : 'the-high-ground';
}

/**
 * A retry must use the SAME durable, server-generated event timestamp as the
 * accepted reporting/close operation. Never supply a fresh transport retry time.
 * Database upsert uses GREATEST to make concurrent updates monotonic.
 */
export function extendContributionRestriction(currentExpiresAt: Date | null | undefined, eventAt: Date): Date {
    const eventMs = eventAt.getTime();
    if (!Number.isFinite(eventMs) || !Number.isFinite(eventMs + RESTRICTION_DURATION_MS))
        throw new RangeError('Invalid contribution event timestamp');
    const currentMs = currentExpiresAt?.getTime() ?? Number.NEGATIVE_INFINITY;
    if (Number.isNaN(currentMs)) throw new RangeError('Invalid existing restriction expiry');
    return new Date(Math.max(currentMs, eventMs + RESTRICTION_DURATION_MS));
}

/** From server-validated report data ONLY; not the raw MCP/client request.
 * H supplies protectedSecurityWithheldCheckIds after applying its trusted guard.
 * An exempt security result never exempts unrelated metadata/feedback.
 */
export interface ValidatedContributionDisclosure {
    checks: ReadonlyArray<{
        signalId: string;
        checkStatus: string;
        finding?: string | null;
        userVerdict?: string | null;
        agentSuggestedVerdict?: string | null;
        fixStatus?: string | null;
        userNote?: string | null;
        signalFeedback?: string | null;
    }>;
    projectContext?: Readonly<Record<string, string | readonly string[] | undefined>>;
    company?: string | null;
    /** Future explicit report fields; do not pass optional free-text notes here. */
    explicitMetadata?: Readonly<Record<string, string | null | undefined>>;
    /** Trusted classification from the security guard; NEVER client provided. */
    protectedSecurityWithheldCheckIds: ReadonlySet<string>;
}

/** One Boolean for the whole accepted report intent, regardless of how many fields are withheld. */
export function hasOrdinaryWithheld(disclosure: ValidatedContributionDisclosure): boolean {
    if (disclosure.company === 'withheld') return true;
    if (Object.values(disclosure.projectContext ?? {}).some((value) => value === 'withheld')) return true;
    if (Object.values(disclosure.explicitMetadata ?? {}).some((value) => value === 'withheld')) return true;
    return disclosure.checks.some((check) => {
        // Protected security withholding covers only this signal's guarded result
        // placeholders, not its independent signal-quality feedback.
        if (check.signalFeedback === 'withheld') return true;
        // Owner-withheld masking is derived from the same disclosure choice;
        // never create an additional independent restriction event for it.
        if (check.agentSuggestedVerdict === 'withheld' && check.userVerdict !== 'withheld') return true;
        if (disclosure.protectedSecurityWithheldCheckIds.has(check.signalId) && check.checkStatus === 'withheld')
            return false;
        return (
            check.checkStatus === 'withheld' ||
            check.finding === 'withheld' ||
            check.userVerdict === 'withheld' ||
            check.fixStatus === 'withheld' ||
            check.userNote === 'withheld'
        );
    });
}
