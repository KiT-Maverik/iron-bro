/** Scoring methodology v2. Keep points and prior centralized and versioned. */
export const SIGNAL_SCORING_VERSION = 2;
/** One transaction-scoped PostgreSQL advisory lock serializes reports, editorial membership writes and rebuilds. */
export const SIGNAL_SCORING_LOCK_NAMESPACE = 47653;
export const SIGNAL_SCORING_LOCK_KEY = 1;
export const SIGNAL_SCORING_PRIOR = 20;
export const SIGNAL_SCORING_POINTS = {
    fixed: 5,
    accepted: 2,
    /** Preserve weights of historical pre-taxonomy confirmed records only. */
    legacyConfirmed: 2,
    legacyWontFix: -1,
    falsePositive: -4,
    irrelevant: -1,
    trivial: -1,
    notWorthFixing: -1,
    skipped: -1,
} as const;

type ScoredCheck = {
    checkStatus: string;
    userVerdict: string | null;
    fixStatus: string | null;
};

/**
 * Exactly one outcome per report. A positive owner disposition + fixed gives +5, not +7.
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
    if (check.userVerdict === 'not-worth-fixing')
        return { weight: SIGNAL_SCORING_POINTS.notWorthFixing, evaluated: 1 };
    if (check.userVerdict === 'confirmed') {
        if (check.fixStatus === 'fixed') return { weight: SIGNAL_SCORING_POINTS.fixed, evaluated: 1 };
        if (check.fixStatus === 'wont-fix') return { weight: SIGNAL_SCORING_POINTS.legacyWontFix, evaluated: 1 };
        return { weight: SIGNAL_SCORING_POINTS.legacyConfirmed, evaluated: 1 };
    }
    if (['fix-now', 'put-in-backlog', 'too-expensive-to-fix'].includes(check.userVerdict ?? '')) {
        if (check.fixStatus === 'fixed') return { weight: SIGNAL_SCORING_POINTS.fixed, evaluated: 1 };
        return { weight: SIGNAL_SCORING_POINTS.accepted, evaluated: 1 };
    }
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

/**
 * Independent agent-to-owner verdict consensus. Bayesian shrinkage toward an
 * uninformative 50% prior avoids treating a single matching proposal as 100%.
 * Null means there have been no comparable pairs, not zero agreement.
 */
export const SIGNAL_CONSENSUS_PRIOR = 20;

export function calculateConsensusScore(matched: number, comparable: number): number | null {
    if (
        !Number.isSafeInteger(matched) ||
        !Number.isSafeInteger(comparable) ||
        comparable < 0 ||
        matched < 0 ||
        matched > comparable
    )
        throw new Error('Invalid consensus evidence');
    if (comparable === 0) return null;
    return (100 * (matched + SIGNAL_CONSENSUS_PRIOR / 2)) / (comparable + SIGNAL_CONSENSUS_PRIOR);
}
