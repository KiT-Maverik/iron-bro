/**
 * Canonical performance-score explanations shared by public and agent Q&A.
 */
// IDs are stable Q&A anchors; indexes must remain globally unique across all categories.
// Privacy Q&A already owns 86/87, so these new metric entries use 93/94.
export const performanceMetricQuestions = [
    {
        id: 'metric-overview',
        category: 'metrics',
        index: '93',
        question: 'What do performance metrics measure?',
        answer: 'An Iron Bro signal describes a potential engineering problem worth investigating. On its own, it is not a verdict on the code or a measure of how good, bad, popular or relevant that signal is. To understand how useful a signal is in practice, we collect evidence from real reviews: how often the signal is delivered, how agents investigate it, how owners evaluate findings and how often their decisions agree with agent recommendations. The performance metrics below summarize different parts of that evidence. We use them to improve the quality of the signals we offer and help you decide which ones deserve closer attention. They are indicators, not guarantees: they cannot prove that a problem exists in your project or directly measure how common it is across all codebases.',
    },
    {
        id: 'metric-served',
        category: 'metrics',
        index: '94',
        question: 'What does "Served" measure?',
        answer: 'Served counts how many times a signal was delivered to an agent for review. It does not mean that the agent checked the code, found a problem, received a confirming verdict or fixed anything. For Signal Sets, Served represents deliveries of current member signals, including deliveries from reviews that did not explicitly select the set.',
    },
    {
        id: 'metric-weight',
        category: 'metrics',
        index: '41',
        question: 'What does "Weight" measure?',
        answer: 'Weight adds up real review outcomes for a signal. A reported fix provides the strongest positive evidence, while other accepted findings also count positively even if too expensive to fix. False positives reduce the score more strongly; skipped, trivial, irrelevant and not-worth-fixing outcomes also count against it. Each evaluated check contributes one outcome, and merely receiving or withholding a signal adds nothing. Weight can be negative. For a Signal Set, the displayed Weight is the average across its current members, including signals without reviews.',
    },
    {
        id: 'metric-rating',
        category: 'metrics',
        index: '42',
        question: 'What does "Rating" mean?',
        answer: "Rating puts a signal's accumulated review outcomes in context by accounting for how many checks were actually evaluated. It starts conservatively when there is little evidence, so a handful of favorable reviews does not immediately establish a strong reputation. A consistently useful signal can earn a higher rating, while negative outcomes pull it down. Simply serving a signal or withholding results does not improve it. A Signal Set shows the average of its members' Ratings, not a new rating calculated from pooled reviews.",
    },
    {
        id: 'metric-performance-score',
        category: 'metrics',
        index: '43',
        question: 'What is "Performance Score"?',
        answer: "Performance Score considers both the signal's Rating and the amount of evaluated review evidence behind it. Consistently useful outcomes supported by more real-world checks carry more weight, but the influence of review volume grows gradually so raw popularity is not the same as credibility. Poor outcomes can result in a negative score. A Signal Set shows the average Performance Score of all its current signals, including unreviewed signals with neutral scores.",
    },
    {
        id: 'metric-consensus',
        category: 'metrics',
        index: '85',
        question: 'What does "Consensus" measure?',
        answer: 'Consensus measures how often the review owner chooses the exact positive action independently recommended by the agent for the same suspected code finding. An agent may recommend only fix-now, put-in-backlog or too-expensive-to-fix; a negative owner verdict such as false-positive or not-worth-fixing is a disagreement, not a missing observation. A different positive owner action is also a disagreement about disposition, not necessarily about whether the finding is real. Only checked suspected findings with a stored agent recommendation and a substantive owner verdict count. Skipped, withheld, non-findings and historical NULL recommendations are excluded. When the owner withholds their verdict, the server stores no agent proposal. The Bayesian score conservatively shrinks toward 50% until sufficient evidence accumulates. No comparable pairs means Consensus is unavailable. It measures recommendation agreement, not objective correctness. Signal Sets show the mean Consensus of members with comparable evidence.',
    },
] as const;

/** Canonical Q&A destinations for the Signal and Signal Set directory metrics. */
export const cardMetricQuestionIds = {
    served: 'metric-served',
    weight: 'metric-weight',
    rating: 'metric-rating',
    consensus: 'metric-consensus',
    score: 'metric-performance-score',
} as const;

export function cardMetricQuestionHref(kind: keyof typeof cardMetricQuestionIds): string {
    return `/qa?category=metrics#${cardMetricQuestionIds[kind]}`;
}

/** Resolve a Q&A item back to the same metric icon used in directory cards. */
export function cardMetricKindForQuestionId(id: string): keyof typeof cardMetricQuestionIds | undefined {
    return (Object.keys(cardMetricQuestionIds) as Array<keyof typeof cardMetricQuestionIds>).find(
        (kind) => cardMetricQuestionIds[kind] === id,
    );
}
