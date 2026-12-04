import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-005.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-unnecessary-recompilation-fan-out-from-concrete-dependencies',
    name: 'Unnecessary Recompilation Fan-Out from Concrete Dependencies',
    summary:
        'Internal implementation edits trigger broad downstream recompilation because consumers depend on unstable concrete definitions rather than a proportionate stable boundary.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An internal implementation change in one module forces expensive rebuilds of unrelated consumers, even though the consumers do not use the changed behavior or a modified supported contract. Source-level concrete dependencies, broad headers, implementation imports or insufficiently isolated build units make recompilation propagate through the dependency graph. The issue is a **demonstrated unnecessary compile/rebuild dependency**, not a blanket ban on imports of concrete classes.\n\nFeathers illustrates this with a handler that initially depends on concrete scheduler/database and opportunity classes; stable, narrow interfaces can act as a _compilation firewall_ when implementation classes evolve (Chapter 7, pp. 81–85).',
    consequences:
        '- Iterative edit-build-test cycles are delayed even when the changed module itself compiles quickly.\n- Developers and agents batch unrelated edits to avoid slow builds, making regressions harder to attribute.\n- Small internal changes generate disproportionate rebuild work and CI consumption.',
    detection:
        'Choose a representative implementation-only edit whose public behavior and contract remain unchanged. Inspect incremental build traces or dependency graphs and measure which consumer units actually recompile or retest because of it. Follow direct includes, implementation imports, generated headers and exported type references back to the coupling edge. Confirm both that the fan-out is **avoidable given the supported architecture** and that it imposes a material cost. Compare with actual cache behavior, native incremental compilation and affected-package selection before attributing delay to code architecture.\n\nDistinguish from **CI-004**, where an orchestrator needlessly builds unrelated packages despite accurate dependency boundaries, and **CI-001**, which diagnoses observed feedback delays at the workflow level. This signal targets the **code/build dependency shape** that makes a dependency-aware build legitimately rebuild too much.',
    remediation:
        'Extract the smallest stable contract between the changed implementation and consumers, isolate volatile details behind modules/adapters, replace unnecessary transitive header includes with forward declarations where supported, and restrict public exports to genuine dependencies. Re-run the same incremental-build benchmark to confirm an improvement and retain relevant integration checks. Adopt compile-firewall techniques only where the measured benefit exceeds the abstraction and maintenance cost.',
    exceptions:
        'Header-only libraries, templates, generics, inline functions, generated contracts, metaprogramming and cross-module inlining can intentionally couple compilation. In a small codebase with fast builds, additional interfaces/packages may be unjustified. A consumer must recompile when its actual ABI, type contract or behavior dependency changes; that is not unnecessary fan-out.',
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
