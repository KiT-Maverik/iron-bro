/**
 * Canonical performance-score explanations: reused by Q&A, the public agent Q&A
 * endpoint, and the info tooltips in Signal and Signal Set performance cards.
 */
export const performanceMetricQuestions = [
    {
        id: 'metric-weight',
        category: 'metrics',
        index: '41',
        question: 'What does Weight measure?',
        answer: 'Weight adds up real review outcomes for a signal. A reported fix provides the strongest positive evidence, while confirmed findings also count positively. False positives reduce the score more strongly; skipped, trivial, irrelevant and not-worth-fixing outcomes also count against it. Each evaluated check contributes one outcome, and merely receiving or withholding a signal adds nothing. Weight can be negative. For a Signal Set, the displayed Weight is the average across its current members, including signals without reviews.',
    },
    {
        id: 'metric-rating',
        category: 'metrics',
        index: '42',
        question: 'What does Rating mean?',
        answer: 'Rating puts a signal\'s accumulated review outcomes in context by accounting for how many checks were actually evaluated. It starts conservatively when there is little evidence, so a handful of favorable reviews does not immediately establish a strong reputation. A consistently useful signal can earn a higher rating, while negative outcomes pull it down. Simply serving a signal or withholding results does not improve it. A Signal Set shows the average of its members\' Ratings, not a new rating calculated from pooled reviews.',
    },
    {
        id: 'metric-performance-score',
        category: 'metrics',
        index: '43',
        question: 'What is Performance Score?',
        answer: 'Performance Score considers both the signal\'s Rating and the amount of evaluated review evidence behind it. Consistently useful outcomes supported by more real-world checks carry more weight, but the influence of review volume grows gradually so raw popularity is not the same as credibility. Poor outcomes can result in a negative score. A Signal Set shows the average Performance Score of all its current signals, including unreviewed signals with neutral scores.',
    },
] as const;
