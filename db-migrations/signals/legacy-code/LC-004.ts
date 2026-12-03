import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-004.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-uncontrolled-conditional-compilation-variants',
    name: 'Uncontrolled Conditional-Compilation Variants',
    summary:
        'Nested or scattered compile-time switches create materially divergent program variants without clear ownership and adequate variant verification.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['ci-cd', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Conditional compilation or preprocessing controls many interleaved branches of production logic, effectively maintaining multiple behaviorally distinct programs in the same code without clear feature/target ownership. The issue is **consequential variant complexity**, not the presence of a `#if`, build flag or macro. Feathers cautions that heavy conditional compilation obscures understanding and permits surprising macro behavior.',
    consequences:
        '- One target/flag combination can compile or behave incorrectly while a different default build passes.\n- Macro expansion and nested switches make code review, debugging, dependency analysis and safety checks less reliable.\n- Variants drift as fixes land in one branch and not its relevant siblings.',
    detection:
        'Locate conditional compilation directives, generated code substitutions and build-time switches. Map the supported platform/feature combinations and identify materially different algorithms, declarations, contracts or security paths. Check whether ownership is clear, whether conditional branches remain understandable and whether relevant variants are compiled/tested. Confirm a realistic regression or maintenance risk, such as a supported target excluded from checks or a shared invariant implemented differently behind a switch. Do not assign arbitrary count or nesting-depth thresholds.',
    remediation:
        'Keep platform-specific branches at stable adapters and narrow modules where practical; replace unsuitable text macros with typed language constructs or explicit runtime strategies where they preserve the required semantics. Eliminate obsolete variants and define a supported build matrix with proportionate compilation and contract checks. For embedded or native systems, retain legitimate preprocessing where it is simpler than runtime indirection; document and verify the relevant variants.',
    exceptions:
        'Feathers uses scoped `#ifdef TESTING` macros as a practical C test seam in Chapter 19. This is not an antipattern on its own. Flag only if test-only conditional definitions leak into production, materially divergent supported variants remain unverified, or build selection becomes opaque.\n\nDebug instrumentation, CPU/OS-specific code, ABI constraints, build-time security policy, generated feature gates and zero-cost embedded abstractions can legitimately require conditional compilation. A small clear `#if` is not a defect, and exhaustive testing of impossible flag combinations is not required.',
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
