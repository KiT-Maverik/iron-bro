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
        answer: "Rating puts a signal's accumulated review outcomes in context by accounting for how many checks were actually evaluated. It starts conservatively when there is little evidence, so a handful of favorable reviews does not immediately establish a strong reputation. A consistently useful signal can earn a higher rating, while negative outcomes pull it down. Simply serving a signal or withholding results does not improve it. A Signal Set shows the average of its members' Ratings, not a new rating calculated from pooled reviews.",
    },
    {
        id: 'metric-performance-score',
        category: 'metrics',
        index: '43',
        question: 'What is Performance Score?',
        answer: "Performance Score considers both the signal's Rating and the amount of evaluated review evidence behind it. Consistently useful outcomes supported by more real-world checks carry more weight, but the influence of review volume grows gradually so raw popularity is not the same as credibility. Poor outcomes can result in a negative score. A Signal Set shows the average Performance Score of all its current signals, including unreviewed signals with neutral scores.",
    },
    {
        id: 'metric-consensus',
        category: 'metrics',
        index: '85',
        question: 'What does Consensus measure?',
        answer: "Consensus measures how often an independent reviewing agent's suggested verdict agrees with the review owner's final verdict for the same suspected code finding. Only explicit comparable decisions count. Missing suggestions, skipped, deferred-to-human or withheld agent verdicts, and findings that were not suspected contribute nothing to substantive Consensus. deferred-to-human means the agent actually presented the suspected finding to a human reviewer and relied on that person's decision instead of making its own. This is neither agreement nor disagreement, and does not trigger Slopwalker. When the owner withholds a verdict, the stored agent proposal is also withheld, regardless of what was submitted; this privacy choice remains available for future disclosure-frequency analytics, but a server-forced match is not independent agreement. The score starts conservatively toward a neutral midpoint when there is little evidence, so a handful of matching reports cannot imply universal agreement. When no comparable pairs exist, Consensus is unavailable rather than zero. This measures agreement, not whether either judgment is objectively correct. A Signal Set displays the average score of members with comparable reports, not a pooled decision count.",
    },
] as const;
