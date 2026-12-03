import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'idempotency-identity-conflates-separate-intent',
    name: 'Idempotency Identity Conflates Separate Intent',
    summary:
        'Deduplication treats legitimately distinct operations as retries because it derives identity only from equal payloads.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A service hashes request content or uses a non-scoped token without confirming that two requests represent the same caller intent. Two independent but identical provisioning actions can be suppressed as duplicates, or a reused key with changed arguments can be accepted.`,
    consequences: `- Valid repeat requests silently lose desired effects.
- Different requests can retrieve incorrect prior outcomes or cross tenant boundaries.`,
    detection: `- Inspect deduplication key construction, caller scope and handling of same-key/different-parameters requests.
- Test identical payloads with different explicit intent, same key with changed payload and cross-tenant collisions.
- Report only when the business permits truly independent identical requests and the deduplication conflates them.
- Inspect request-id scope, retention and handling of new intent versus the same retry; identifier presence alone does not establish proper intent isolation.`,
    remediation: `- Use a caller-generated request ID scoped to principal/tenant and operation; store and validate the request's semantic fingerprint.
- Reject conflicting reuse of the same identifier with different intent instead of silently returning an unrelated result.`,
    exceptions: `- Natural idempotency by a unique business key is valid when the domain itself forbids duplicate resources.`,
    supportingPublications: [
        'agent05-aws-builders-library-making-retries-safe-with-idempotent-apis-3bbeul',
        'agent05-google-155-1kqlkby',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws', 'company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
