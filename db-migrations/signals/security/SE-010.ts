import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-010.md. Database identities are server-owned. */
const signal = {
    slug: 'security-development-configuration-leakage',
    name: 'Development Configuration Leakage',
    summary: 'Debugging or permissive development settings remain active in production.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['ci-cd', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'Debug and permissive development settings remain active in deployed environments.',
    problem:
        'A development-only configuration, test control or debug facility reaches a production environment with permissions, information exposure or behavior that is incompatible with the production security contract. Examples include mock-auth bypasses, debug endpoints returning secrets, permissive CORS combined with credentialed access, or test APIs that can create privileged states without normal authorization. The mere presence of a debug symbol or non-production test code in the repository does **not** establish production exposure.\n\nProduction configuration enables a debug-only interface, mocked authentication, overly permissive development policy or other testing shortcut that should be restricted to a trusted non-production environment. The defect is the effective deployment behavior, not the presence of a debug flag in source control.',
    consequences:
        '- An unauthorized caller may bypass authentication or authorization, change protected system state, or access sensitive diagnostic data.\n- Misconfigured development credentials, permissive network policies or logging can expose information or capabilities beyond the production threat model.\n- A release that depends on manual flag discipline may accidentally enable privileged test controls during later rollouts or recovery operations.\n\n- Test authentication bypasses or debug routes can expose protected operations or sensitive application state to production callers.\n- Permissive CORS, verbose diagnostics or development credentials can expand access and disclosure beyond the intended production policy; actual impact depends on the affected control and threat model.',
    detection:
        '1. Identify controls explicitly intended only for development, test fixtures or isolated administration, including mock identity providers, privileged state-setting endpoints, debug routes and permissive security flags.\n2. Inspect **effective production deployment**, not only source defaults: build variants, environment overlays, infrastructure configuration, route registration, proxy rules, feature flags and role-based access enforcement. Check whether the capability is reachable by an unauthorized or insufficiently trusted principal.\n3. For each exposed path, establish what it actually allows (e.g., bypassing a domain check, writing production data, disclosing a secret). Reproduce using safe non-destructive authorization/configuration tests where permitted. A test API compiled into a binary but provably disabled or protected is not itself a confirmed vulnerability.\n4. Trace how production defaults are selected and whether automated checks prevent accidental enablement. Distinguish intentionally secured operational diagnostics and production-safe feature flags from development-only bypasses.\n\n**Source-specific check (Chapter 28):** the book proposes a testing API with elevated privileges to bypass security and expensive resources, then warns that its superpowers may be dangerous in production. Confirm **actual exposure and authority** rather than flagging every test interface.\n\n- Trace development flags and defaults from source configuration through container images, deployment manifests, environment variables, feature-flag services and runtime middleware. Confirm which settings are effective in the target production deployment.\n- Check production route reachability and authorization using authorized, non-destructive negative tests. Inspect debug endpoints, mock-identity branches, wildcard origin rules, verbose error payloads and credentials intended for local testing; validate effective gateway and ingress behavior as well as application configuration.\n- Compare observed behavior with the documented production security policy. Do not flag sample configuration, disabled code or safely isolated development deployments without evidence of exposure.\n- Distinguish SE-016 (unsafe out-of-box production defaults) from a development setting unintentionally carried into production; report one underlying configuration failure, not both.',
    remediation:
        'Remove dangerous test controls from production artifacts where feasible, or isolate them in a separately deployable test component. Apply fail-closed production defaults, explicit environment allowlists, least-privilege authorization and network restrictions for any deliberately retained diagnostics. Remove mock authentication and sensitive debug output from real-user execution paths. Add release/build-time checks and deployment tests that verify privileged routes are absent or inaccessible to unauthorized roles; exercise normal production authentication separately. Avoid hiding a risky endpoint behind an obscure URL or a client-side feature flag alone.\n\n- Make production behavior secure by default and gate development-only capabilities behind an explicit, environment-scoped enablement that fails closed when configuration is missing or invalid.\n- Remove test credentials and mock-auth fallbacks from production credentials and routes; restrict diagnostics and origins according to actual browser, credential and authorization requirements.\n- Add deployment-level checks exercising the effective production configuration, not only unit tests of config constants. Verify that the remediation disables the exposed capability without breaking required operational diagnostics.',
    exceptions:
        "Development conveniences can be valid in isolated local environments.\n\n**Clean Architecture source note (Chapter 28):** Robert C. Martin, _Clean Architecture_, Chapter 28 (supplied PDF pp. 193–194), proposes a testing API with privileged capabilities to bypass security and costly resources for test setup, then explicitly cautions that such 'superpowers' could be dangerous in production and may need separate deployment. This reinforces SE-010 when a **dangerous test-only capability is actually exposed**; merely adding test tooling does not establish exposure.\n\n- Intentionally exposed diagnostics or testing facilities can be acceptable behind separately verified production-grade authentication, network isolation and audit controls.\n- Local, preview or isolated test environments are outside this signal unless they are reachable as production-equivalent attack surfaces.",
    supportingPublications: ['clean-architecture', 'source-owasp-api-security-top-10-2023'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-architecture',
    'source-owasp-api-security-top-10-2023',
] as const satisfies readonly SignalSetSlug[];
export default signal;
