import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-008.md; frozen source remains intact. */
const signal = {
    slug: 'reachable-legacy-endpoint-outside-active-api-inventory',
    name: 'Reachable Legacy Endpoint Outside Active API Inventory',
    summary:
        'A live legacy or alternate API route remains reachable without ownership, security policy and a supported retirement path.',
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
        'Deprecated routes, old API hosts or shadow controllers still receive production traffic or access current data after their version has fallen outside maintained contract, deployment and security controls.',
    consequences:
        '- A weaker old endpoint can bypass newer authentication or validation rules.\n- Consumers and incident responders cannot identify which exposed surfaces remain supported.',
    detection:
        '- Compare deployed ingress/routes and controllers with the supported API specification and version inventory; include alternate domains and canary/staging exposure.\n- Verify the endpoint is actually reachable and whether its owner, auth policy, dependency patches and retirement window are managed.\n- Do not report a merely undocumented internal route when its scope and controls are intentionally managed.',
    remediation:
        '- Retire unused routes or bring the active endpoint under a documented ownership, security and compatibility policy; monitor usage through deprecation.\n- Check all versions sharing production data for equivalent authorization and validation.',
    exceptions:
        '- Published compatibility routes may intentionally remain active with documented support and equivalent safeguards.',
    supportingPublications: ['source-owasp-api-security-top-10-2023', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-zalando',
    'source-owasp-api-security-top-10-2023',
] as const satisfies readonly SignalSetSlug[];
export default signal;
