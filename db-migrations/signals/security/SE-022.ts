import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-022.md; no stored identity authored. */
const signal = {
    slug: 'security-third-party-api-response-treated-as-trusted-internal-state',
    name: 'Third-Party API Response Treated as Trusted Internal State',
    summary:
        'External API data is promoted directly into privileged decisions or execution without validating its origin, type and allowed effects.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Code assumes a vendor's response is safe because the vendor is trusted, then forwards response fields to storage, access control, redirect targets, database queries or execution sinks without suitable validation.",
    consequences:
        '- A compromised or malformed upstream response can manipulate authorization, routing or persisted business state.\n- Unexpected data formats and values can cascade into failures across internal services.',
    detection:
        "**Semantically unsafe partner events (Secure by Design, Chapter 11):** Even a syntactically valid and authentically delivered `Payment` from a trusted bank can mean only 'registered', not 'completed'. Compare partner message documentation with the internal state change; test `Payment`, `Confirm`, and terminal `Bounce` sequences before granting business benefits. For a cross-context meaning collision, prefer SBD-AR-001 rather than reporting both.\n\n- Locate external HTTP/RPC clients and trace response fields into sensitive decisions and side-effecting sinks.\n- Verify transport/origin authentication, response validation, allowlisted fields and constrained follow-on operations; check error and redirect handling.\n- Do not classify the mere presence of third-party data as a defect if the consuming boundary enforces the appropriate contract. This is the third-party specialization of SE-002.",
    remediation:
        '- Validate external responses as untrusted boundary data, use purpose-specific schemas, limit privileged actions and maintain secure transport/redirect policies.\n- Separate parsing/normalization from authority-bearing decisions and test malformed/compromised upstream responses.',
    exceptions:
        '- A formally trusted, verified and versioned internal protocol may use lighter checks when equivalent enforcement already exists upstream.',
    supportingPublications: ['secure-by-design', 'source-owasp-api-security-top-10-2023'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'source-owasp-api-security-top-10-2023',
] as const satisfies readonly SignalSetSlug[];
export default signal;
