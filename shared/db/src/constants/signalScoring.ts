/** Scoring methodology v1. Keep points and prior centralized and versioned. */
export const SIGNAL_SCORING_VERSION = 1;
/** One transaction-scoped PostgreSQL advisory lock serializes reports, editorial membership writes and rebuilds. */
export const SIGNAL_SCORING_LOCK_NAMESPACE = 47653;
export const SIGNAL_SCORING_LOCK_KEY = 1;
export const SIGNAL_SCORING_PRIOR = 20;
/** Avoid publishing apparent agreement from a handful of paired opinions. */
export const SIGNAL_CONCORDANCE_MIN_COMPARISONS = 20;

/**
 * Exact agreement only. A finding of 'suspected' does not itself mean that an
 * agent agreed/disagreed with an owner's final disposition.
 */
export function reportedVerdictAgreement(check: {
    checkStatus: string;
    finding: string | null;
    agentProposition?: string | null;
    userVerdict: string | null;
}): 'agree' | 'disagree' | null {
    if (check.checkStatus !== 'checked' || check.finding !== 'suspected' || !check.agentProposition)
        return null;
    if (!['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam'].includes(check.userVerdict ?? ''))
        return null;
    return check.agentProposition === check.userVerdict ? 'agree' : 'disagree';
}

/** Null means insufficient comparable evidence, never zero agreement. */
export function calculateConcordance(agreed: number, total: number): number | null {
    if (!Number.isSafeInteger(agreed) || !Number.isSafeInteger(total) || agreed < 0 || total < agreed)
        throw new Error('Invalid concordance inputs');
    return total >= SIGNAL_CONCORDANCE_MIN_COMPARISONS ? (100 * agreed) / total : null;
}
export const SIGNAL_SCORING_POINTS = {
    fixed: 5,
    confirmed: 2,
    falsePositive: -4,
    irrelevant: -1,
    trivial: -1,
    wontFix: -1,
    skipped: -1,
} as const;

type ScoredCheck = {
    checkStatus: string;
    userVerdict: string | null;
    fixStatus: string | null;
};

/**
 * Exactly one outcome per report. Confirmed + fixed gives +5, not +7.
 * Feedback about the signal's content is a moderation concern, not rating input.
 * Served/withheld have no effect, and unknown outcomes cannot manufacture points.
 */
export function scoreReportedCheck(check: ScoredCheck): { weight: number; evaluated: number } {
    if (check.checkStatus === 'served' || check.checkStatus === 'withheld') return { weight: 0, evaluated: 0 };
    if (check.checkStatus === 'skipped') return { weight: SIGNAL_SCORING_POINTS.skipped, evaluated: 1 };
    if (check.checkStatus !== 'checked') return { weight: 0, evaluated: 0 };

    if (check.userVerdict === 'false-positive') return { weight: SIGNAL_SCORING_POINTS.falsePositive, evaluated: 1 };
    if (check.userVerdict === 'irrelevant') return { weight: SIGNAL_SCORING_POINTS.irrelevant, evaluated: 1 };
    if (check.userVerdict === 'trivial') return { weight: SIGNAL_SCORING_POINTS.trivial, evaluated: 1 };
    if (check.fixStatus === 'fixed') return { weight: SIGNAL_SCORING_POINTS.fixed, evaluated: 1 };
    if (check.fixStatus === 'wont-fix') return { weight: SIGNAL_SCORING_POINTS.wontFix, evaluated: 1 };
    if (check.userVerdict === 'confirmed') return { weight: SIGNAL_SCORING_POINTS.confirmed, evaluated: 1 };
    return { weight: 0, evaluated: 1 };
}

/** Bayesian average with a neutral zero prior, followed by logarithmic evidence weighting. */
export function calculateSignalScores(weight: number, evaluated: number) {
    if (!Number.isSafeInteger(weight) || !Number.isSafeInteger(evaluated) || evaluated < 0)
        throw new Error('Invalid signal score inputs');
    const rating = weight / (evaluated + SIGNAL_SCORING_PRIOR);
    return {
        weight,
        rating,
        performanceScore: rating * Math.log10(1 + evaluated),
    };
}
