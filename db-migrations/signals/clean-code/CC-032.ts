import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-032.md; database identity is allocated on import. */
const signal = {
    slug: 'missing-consumer-specific-external-api-contract-tests',
    name: 'Missing Consumer-Specific External API Contract Tests',
    summary:
        'Critical application assumptions about a third-party dependency are unverified at the integration seam, leaving upgrades able to break supported behavior silently.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Production code depends on particular third-party API semantics—configuration defaults, error mapping, lifecycle rules, output shape, timeout behavior or version compatibility—but the project has no representative automated check of those **consumer assumptions** at the integration boundary. This can happen after experimental exploration of a dependency stays in ad hoc scripts, or when a wrapper hides a vendor without testing whether it still satisfies the application's contract. The goal is not to retest the third-party library's entire implementation.",
    consequences:
        '- A routine dependency upgrade may violate assumptions despite passing tests that only mock the vendor.\n- Integration errors are diagnosed late within business workflows rather than at the external boundary.\n- Developers hesitate to update dependencies because the existing integration behavior is undocumented and unverified.',
    detection:
        "Chapter 26 contains concrete Python Queue/Process learning tests for the operations the Hydra application actually relied on: successful enqueue/dequeue, full-queue behavior, empty-timeout return and process communication. The author reused these checks during Python 2→3 migration to confirm expected behavior. Compare the dependency upgrade or migration to **consumer-relevant contract assertions**, rather than requiring a suite that retests the whole language runtime or dependency internals.\nPick a consequential external integration and identify the specific provider behavior the application relies on. Inspect tests for exercises of the real provider at the agreed supported version, environment or test double contract, and check whether those tests are run during relevant upgrade validation. Demonstrate a credible untested behavior, not merely absence of broad third-party unit tests. Confirm that a contract could be checked with proportionate effort and stability. Distinguish from **TE-010** (wasteful retesting of vendor internals), **TE-007** (code coverage instrumentation) and **CC-023** (general high-risk behavior without regression protection).\n\n**Version-number countercheck (Software Engineering at Google, Chapter 21):** when updating an external API within an allegedly nonbreaking SemVer range, examine the _consumer behaviors actually relied on_—error, ordering, side effects, ABI and data semantics—rather than assuming version labels prove safety. Run proportionate contract/integration checks for consequential assumptions and confirm that the selected versions are compatible at the real boundary. A trusted package's ordinary patch upgrade does not demand a full cross-ecosystem test suite; this is a risk-based consumer test check, not an assertion that SemVer is always broken.",
    remediation:
        "Write small focused learning/contract tests at the boundary using the provider's public API exactly as the application uses it. Assert only consumer-relevant guarantees, including relevant versions, error states and compatibility guarantees. Run them against upgraded versions at an appropriate CI stage, with secrets and non-deterministic network dependencies isolated by approved test environments or contract stubs. Prefer one maintainable test per material assumption to a broad snapshot of vendor behavior.",
    exceptions:
        'Trivial and highly stable standard-library calls, dependencies already certified by another reliable shared contract suite, and integrations for which the external service cannot be exercised can justify alternative checks. Network access, secrets or vendor quotas may require manual verification or sandbox-specific runs, documented without claiming fully automated protection. Avoid brittle tests coupled to undocumented vendor internals.',
    supportingPublications: ['software-engineering-at-google', 'clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
