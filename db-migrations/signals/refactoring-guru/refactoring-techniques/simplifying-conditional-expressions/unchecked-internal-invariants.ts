import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/unchecked-internal-invariants.md; historical RG-RT-015 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unchecked-internal-invariants',
    name: 'Unchecked Internal Invariants',
    summary: 'Important internal assumptions are relied upon without a check at an appropriate trust boundary.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Code relies on a critical internal relationship—for example, a state transition requiring an initialized identifier—without enforcing it at construction or the transition boundary. A realistic violation can then travel further as silently invalid state or a misleading error.',
    consequences: 'Unexpected internal states can spread far from the defect and become difficult to diagnose.',
    detection:
        'State the exact invariant and where it is supposedly established. Trace entrypoints, deserialization, concurrent mutations and state transitions to identify a feasible path that can violate it; check whether types, validated constructors or database constraints already guarantee it. Report only if a concrete uncontrolled path or consequential diagnostic gap exists, not merely because an `assert` is absent.',
    remediation:
        'Apply **Introduce Assertion** for genuine programmer-error invariants, or enforce them in constructors and transition methods. If violating the condition must be stopped in production, use a runtime check that cannot be disabled by build/runtime assertion settings and include useful failure context. Validate untrusted inputs explicitly with recoverable errors rather than assertions. Test the violating state and intended normal transitions.',
    exceptions:
        'Redundant assertions increase noise when invariants are statically guaranteed or already validated at trusted boundaries. Some optimizations deliberately avoid repeated checks on hot paths after proving an invariant; preserve correct performance/security trade-offs.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-introduce-assertion'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
