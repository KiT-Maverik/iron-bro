import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-010.md; frozen source remains intact. */
const signal = {
    slug: 'backward-incompatible-api-change-without-consumer-transition',
    name: 'Backward-Incompatible API Change Without Consumer Transition',
    summary:
        'A published stable API changes accepted inputs, outputs or meanings in a way that breaks supported clients without a migration path.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An API revision removes or renames a field, changes its type, makes a previously optional request field mandatory, narrows valid values or silently changes documented semantics while still claiming compatibility.',
    consequences:
        '- Existing deployed clients fail at compile-time, parsing, validation or business behavior.\n- A rollout may break integrations that cannot be redeployed synchronously.',
    detection:
        "**Semantic evolution rather than schema-only compatibility (Secure by Design, Chapter 13):** Compare the meaning of retained event names and API fields before and after a change. A backwards-compatible JSON shape can still mislead an existing consumer when `Payment` changes from settled transfer to merely registered request. Examine domain mapping and dependent side effects; make semantic transitions explicit and migrate consumers where needed. For incompatible cross-context meaning from the outset, prefer SBD-AR-001.\n\n- For internal binary, RPC or file-transfer protocols, verify how both endpoints negotiate or determine supported versions during asynchronous deployments. It is a compatibility defect when an old supported client and newly deployed provider cannot agree on a format that the published transition contract promises, even if both versions work when updated simultaneously.\n- Where clients store structured cookies or serialized state beyond a deployment, test compatibility of legitimately retained prior-version values against the new parser and domain schema. Incompatible old state is a consumer-transition concern even if the request originates from a current browser version.\n- Compare previous and current public API schemas and behavioral tests, including nullability, enum handling, status codes and semantics.\n- Identify which consumers and stability guarantees apply; test representative old clients against the new server.\n- Do not assume every additive field is compatible with every strict consumer; evaluate actual protocol and clients.\n- For a planned API version sunset, inspect measured active consumer usage and migration status; the absence of current version-specific exceptions does not prove that deployed consumers have migrated.\n\nFor consumers deployed on different schedules, examine the actual contract-version negotiation and transition mechanism (for example header/media type, payload/envelope or explicit route versions). Ensure old and new formats can coexist during a supported upgrade window, that deprecation has a consumer-usage and migration plan, and that each version's required-field combinations are validated. Prefer the least complex compatible evolution mechanism: additive schemas can avoid introducing a new numbered version. If unknown-version dispatch silently assumes incompatible semantics, use MAP-API-001 instead of duplicating this compatibility finding.",
    remediation:
        '- Preserve supported contracts across compatible releases, introduce an explicitly versioned/migrated surface for necessary breaking changes, and coordinate a documented transition.\n- Use schema diff and consumer-driven compatibility tests rather than relying only on server unit tests.',
    exceptions:
        '- A closed single-consumer API with coordinated deploy or an explicitly experimental contract may allow synchronized breaking changes.',
    supportingPublications: [
        'secure-by-design',
        'microservices-antipatterns-pitfalls',
        'google-aip-180',
        'zalando-restful-api-guidelines',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-google',
    'company-zalando',
    'microservices-antipatterns-pitfalls',
    'release-it-1e',
    'secure-by-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
