import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'correlated-retry-and-scheduled-work-bursts',
    name: 'Correlated Retry and Scheduled-Work Bursts',
    summary: 'Fixed retry intervals or synchronized jobs create avoidable demand spikes during recovery.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Clients retry at the same deterministic delay after shared failures, or many workers execute identical schedules at a clock boundary. Backoff exists but produces synchronized traffic spikes.`,
    consequences: `- Thundering herds overload dependencies and can re-trigger partial outages.
- Capacity must accommodate spikes unrelated to useful work.`,
    detection: `- Review delay/backoff formulas and periodic trigger schedules across instances; inspect subminute traffic and retry alignment.
- Confirm correlated requests from many workers and assess whether current jitter or scheduling spread is effective.
- Do not flag a fixed schedule on its own when only one executor runs or precise timing is a business requirement.`,
    remediation: `- Add appropriate jitter to retries and independently scheduled work; combine with retry caps and overall budgets.
- For reproducible periodic work, use stable per-worker spread rather than uncontrolled re-randomization every run.`,
    exceptions: `- Real-time coordinated operations can require synchronized execution when capacity is explicitly provisioned for it.`,
    supportingPublications: [
        'agent05-aws-builders-library-timeouts-retries-and-backoff-with-jitter-j4md22',
        'agent05-stripe-blog-idempotency-1mzcgsb',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws', 'company-stripe'] as const satisfies readonly SignalSetSlug[];
export default signal;
