import type { RefinementConfig } from '../types/refinement.types.js';

/** Values accepted from the MCP report. 'served' is only an internal DB state. */
export const reportedCheckStatuses = ['checked', 'skipped', 'withheld'] as const;

/** Explicit non-disclosure is distinct from not performing the check. */
export const reportPlaceholderValues = ['skipped', 'withheld'] as const;

/** Only these five substantive verdicts can be compared for Consensus. */
export const substantiveReviewVerdicts = ['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam'] as const;

export const reviewCheckConstraints = {
    signalId: { type: 'string', minLength: 1 },
    checkStatus: { type: 'string', enum: ['served', ...reportedCheckStatuses] as const },
    finding: {
        type: 'string',
        enum: ['not-found', 'suspected', 'not-applicable', ...reportPlaceholderValues] as const,
    },
    userVerdict: {
        type: 'string',
        enum: [...substantiveReviewVerdicts, ...reportPlaceholderValues] as const,
    },
    /** Required on every new submitted MCP check; historical/served DB rows may remain NULL. */
    agentSuggestedVerdict: {
        type: 'string',
        enum: [...substantiveReviewVerdicts, 'deferred-to-human', 'skipped', 'not-applicable', 'withheld'] as const,
    },
    fixStatus: { type: 'string', enum: ['deferred', 'wont-fix', 'fixed', ...reportPlaceholderValues] as const },
    userNote: { type: 'string', minLength: 1, maxLength: 2000 },
    /** Agent assessment of the signal document itself, independent of the code-review finding. */
    signalFeedback: {
        type: 'string',
        enum: [
            'ok',
            'incorrect',
            'incorrect-classification',
            'incomplete',
            'unclear',
            'duplicate',
            'ai-slop',
            'not-evaluated',
            'withheld',
        ] as const,
    },
    signalFeedbackNote: { type: 'string', minLength: 1, maxLength: 2000 },
    /** Whether a person independently checked this particular finding; null until collected. */
    humanValidation: { type: 'string', enum: ['validated', 'not-validated', 'withheld'] as const },
} as const satisfies RefinementConfig;

/** Public per-signal aggregate dimensions; never aggregate free-form note text. */
export const reviewStatisticParameters = [
    'checkStatus',
    'finding',
    'userVerdict',
    'fixStatus',
    'userNote',
    'signalFeedback',
] as const;

/** Delivery counts are independent from eventually reported results. */
export const signalStatisticParameters = [...reviewStatisticParameters, 'delivery'] as const;

/** Review metrics use bucket counts, with a single exact distinct-signal total. */
export const reviewSessionStatisticParameters = [
    'delivery',
    'uniqueSignals',
    'checkStatus',
    'finding',
    'userVerdict',
    'fixStatus',
    'humanValidation',
    'signalFeedback',
    'userNote',
] as const;

/**
 * User withholding also masks the reviewing agent's proposal. Never persist
 * a substantive agent verdict against a withheld owner result, even when the
 * caller submits one. Keep this sentinel for a future disclosure-agreement
 * statistic; it is NOT substantive finding consensus.
 */
export function normalizeAgentSuggestedVerdict(check: {
    userVerdict: string | null;
    agentSuggestedVerdict?: (typeof reviewCheckConstraints.agentSuggestedVerdict.enum)[number] | null;
}): (typeof reviewCheckConstraints.agentSuggestedVerdict.enum)[number] | null {
    return check.userVerdict === 'withheld' ? 'withheld' : (check.agentSuggestedVerdict ?? null);
}
