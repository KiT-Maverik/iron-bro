import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-020.md; database identity is allocated on import. */
const signal = {
    slug: 'configuration-policy-hidden-in-low-level-code',
    name: 'Configuration Policy Hidden in Low-Level Code',
    summary:
        'A configurable default or operational policy is owned by a low-level implementation instead of the documented application configuration boundary.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'tooling'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An application-level default, feature behavior, deployment setting, or operational threshold is hardcoded deep inside a helper even though it is intended to be chosen by callers or the application composition boundary. The implementation treats the value as a local fact rather than a configurable policy. The issue is **ownership and discoverability of a true configuration decision**, not any constant in implementation code. Chapter 6 of the second edition shows the known `FrontPage` default passed by a higher-level responder into `getPageNameOrDefault`, instead of being buried inside the helper. This is a **positive ownership example**, not evidence that every literal must be configurable.',
    consequences:
        '- Operators or developers must search through implementation details to find the effective setting.\n- Different call paths silently apply inconsistent defaults when policy changes.\n- Tests and deployments cannot reliably provide supported alternatives without patching internal code.',
    detection:
        '**Source-specific configuration check (van Deursen & Seemann, Ch. 2):** Trace whether a data-context or reusable library constructor loads a process working-directory file or reads a connection string on each instantiation. Verify that the value belongs to application configuration, not an intentional library-level discovery contract. The concern is a hidden configuration dependency, duplicated setup and inability to configure a reuse/test context—not a ban on constructors accepting settings or a requirement to inject every constant.\nIdentify a concrete value whose ownership is documented or whose supported variation is evidenced by actual environments, features, or callers. Follow where its effective default is selected and how the value reaches the operation using it. Verify whether a recognized configuration object, startup validation, command-line options or environment contract already owns it. **Confirm** hidden or inconsistent policy; a stable algorithmic constant or protocol-defined value is not a configuration smell. Distinguish from TL-010 (undocumented environment-variable contract) and FE-009 (presentation values hardcoded in views).',
    remediation:
        'Choose the default at a clear application or feature configuration boundary, validate it once where appropriate, and pass an explicit narrow value or injected configuration object to consumers. Avoid reading mutable ambient configuration repeatedly inside domain calculations. Document units, override precedence and compatibility rules; test the default and at least one supported non-default configuration.',
    exceptions:
        'Private, invariant implementation constants should remain near their use. A deliberately self-contained component may own a fixed default, and forcing every local value into global configuration can create an unnecessarily large settings surface. Secrets and deployment-specific values need appropriate protected handling rather than hardcoding or uncontrolled exposure.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
