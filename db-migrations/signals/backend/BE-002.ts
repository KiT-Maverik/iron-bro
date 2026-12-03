import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'non-atomic-idempotency-reservation',
    name: 'Non-Atomic Idempotency Reservation',
    summary:
        'Idempotency key state and business mutation can commit independently, creating false success or duplicate effects.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The service records the idempotency token as consumed before committing a requested mutation, or commits the mutation and only later stores the token. Crashes between these writes leave inconsistent retry behavior.`,
    consequences: `- A retry may be rejected even though the operation never completed.
- A successful operation may be executed twice after an ambiguous failure.`,
    detection: `- Trace the atomicity boundary encompassing token reservation, durable result, business state and any external effects.
- Inject failures between each step and replay the same caller/key; inspect unique constraints, transaction isolation and in-progress semantics.
- Distinguish simple read-only caches or naturally idempotent operations that need no durable key state.`,
    remediation: `- Commit idempotency state and database mutation atomically where possible; coordinate external work using transactional outbox, durable workflow or compensating behavior.
- On retry, return a semantically equivalent outcome, or an explicit safe in-progress/unknown status, per the documented contract.`,
    exceptions: `- Non-durable best-effort deduplication may be acceptable for low-risk events when duplicates are explicitly tolerated.`,
    supportingPublications: ['agent05-aws-builders-library-making-retries-safe-with-idempotent-apis-3bbeul'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws'] as const satisfies readonly SignalSetSlug[];
export default signal;
