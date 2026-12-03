import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-019.md; no stored identity authored. */
const signal = {
    slug: 'security-missing-function-level-authorization',
    name: 'Missing Function-Level Authorization',
    summary:
        'A protected privileged API operation is callable by an authenticated principal lacking the required operation permission.',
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
        'An endpoint or business command checks authentication, hides the button in UI, or checks only resource ownership but fails to enforce whether that role/principal may invoke the operation at all.',
    consequences:
        '- Regular users can call administrative actions, access bulk exports or perform privileged state transitions.',
    detection:
        "**Handler-metadata authorization check (van Deursen & Seemann, Ch. 10):** For command-handler frameworks that derive permission policy from role/permission attributes or registry metadata, verify the **effective default when metadata is missing**. The source's security decorator fails closed rather than permitting an unannotated command. Check that every reachable protected command receives the enforcement wrapper and that the resulting role check occurs _before_ the command's side effects. A command type without an attribute is not inherently vulnerable if an equivalent centrally enforced policy applies.\n\n- Build an operation/role matrix from domain policy rather than URL naming or HTTP method; trace enforcement through routers, middleware and service commands.\n- Call privileged endpoints directly as a lower-privilege principal and confirm an actual protected operation is executed, not merely exposed in the UI.\n- Check external API gateways and policy engines before reporting a missing inline guard; distinguish object-level authorization (SE-014).",
    remediation:
        '- Enforce deny-by-default, operation-scoped permissions in a trusted layer for every protected command and route; test negative role/permission cases.\n- Keep resource-ownership and field-level authorization checks where separately required.',
    exceptions:
        '- Truly public operations, or trusted upstream enforcement with verified coverage, may legitimately omit local role checks.',
    supportingPublications: [
        'secure-by-design',
        'source-owasp-api-security-top-10-2023',
        'dependency-injection-principles-practices-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'source-owasp-api-security-top-10-2023',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
