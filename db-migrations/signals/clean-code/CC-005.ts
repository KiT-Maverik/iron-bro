import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-005.md; database identity is allocated on import. */
const signal = {
    slug: 'unfulfilled-api-behavior-expectations',
    name: 'Unfulfilled API Behavior Expectations',
    summary:
        'A public operation omits behavior promised by its name, contract or established analogous APIs, surprising legitimate callers.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An operation appears to support an ordinary case based on its documented contract, type, naming and consistent neighboring APIs, yet silently ignores, mishandles or excludes that case without communicating the limitation. The relevant expectation must be grounded in **actual project conventions, caller needs or explicit requirements**, not merely a reviewer's preference.",
    consequences:
        '- Integrators must inspect implementations or invent defensive workarounds to discover hidden limitations.\n- New code can replicate the wrong assumption, producing unexpected failures or inconsistent APIs.\n- Behavior varies between similar operations in ways that are not visible at call sites.',
    detection:
        'Identify a concrete expected input or behavior from official docs, tests, product requirements, representative call sites or related APIs. Exercise the case and compare observed behavior to that evidence. Check whether the exclusion is intentionally documented, whether it belongs in the current abstraction and whether compatibility constraints prevent a change. **Confirm** a real expectation violation; an API need not support every plausible convenience. Example: a documented case-insensitive lookup that silently handles only exact casing is suspicious.',
    remediation:
        'Implement the supported behavior and add a regression test, or narrow/rename the API and update its docs/types if the behavior is intentionally unsupported. Prefer explicit errors for rejected inputs over misleading success or silent omission. Evaluate backward compatibility for public consumers before changing semantics.',
    exceptions:
        'Deliberately strict parsers, limited-scope domain APIs, performance-constrained operations and explicitly versioned contracts can exclude otherwise common behavior. A reviewer should not infer an implicit contract solely from a familiar-sounding name.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
