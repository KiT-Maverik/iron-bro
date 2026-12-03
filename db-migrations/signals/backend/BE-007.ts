import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unconditional-retry-of-permanent-failures',
    name: 'Unconditional Retry of Permanent Failures',
    summary: 'A client repeats requests that cannot succeed without changing input or external state.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Retry middleware treats all errors as transient, including predictable validation failures, authorization denials or incompatible requests. The same invalid operation is repeated until an arbitrary attempt limit.`,
    consequences: `- Unnecessary service load and misleading availability metrics.
- User-visible errors are delayed without improving success probability.`,
    detection: `- Inspect retry predicates, error taxonomy and actual responses for a request known to be invalid.
- Test deterministic 4xx and business-rule failures alongside transient timeout or throttling conditions.
- Check eventual-consistency exceptions; some nominal client errors can legitimately become successful later.
- Classify retryability using the actual method's semantics and protocol error codes. Permanent validation errors should not normally be retried, whereas documented eventually consistent states may justify bounded retries.`,
    remediation: `- Classify failures by retryability in context; stop repeating permanent errors and use bounded, delayed retries for transient states.
- Preserve the original meaningful failure to callers instead of masking it with a generic retry-exhausted error.`,
    exceptions: `- Eventually consistent resources or asynchronous readiness can justify bounded retry even after certain client-status responses.`,
    supportingPublications: [
        'agent05-aws-builders-library-timeouts-retries-and-backoff-with-jitter-j4md22',
        'agent05-google-194-lieuu5',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-google',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
