import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-003.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-opaque-test-production-dependency-substitution',
    name: 'Opaque Test-Production Dependency Substitution',
    summary:
        'Test builds silently replace dependencies through classpaths, link settings or preprocessors without an inspectable wiring contract.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests swap production collaborators for substitutes through implicit classpath precedence, linker inputs, build flags, module resolution or preload settings, but the chosen implementation is not visibly controlled or verified. A reviewer cannot readily tell which implementation a test invokes, or whether the production build uses its intended real collaborator. Feathers describes link and preprocessing seams as useful legacy techniques, while explicitly warning that their environment differences must be apparent. **The use of a link seam itself is not the signal**.',
    consequences:
        '- Tests can pass against a stub while production accidentally uses the wrong dependency, or vice versa.\n- Build-order and environment changes silently alter what behavior is exercised.\n- Reviewers spend time tracing indirect wiring rather than assessing actual contracts; misleading regression evidence can survive unnoticed.',
    detection:
        'Trace how a consequential collaborator resolves in **both** test and production builds: link inputs, classpath/module order, preprocessor flags, monkey-patched methods, shadow modules or dependency registries. Determine whether build rules, assertions or artifact checks make the selected implementation evident and prevent a test substitute from leaking into production or another test.\n\nFeathers describes legitimate linker/preprocessor seams (including C/C++ definition completion and Ruby text redefinition); Meszaros describes compile-time Test Hooks. The technique itself is not faulty. Find a credible ambiguity or unsafe selection path: for example a stub shadowing a production symbol without verification, a build flag silently selecting different business behavior, or a global override surviving the test. For test-only executable behavior in a shipped path use TE-029; for failure to restore shared overrides use TE-020.',
    remediation:
        'Make the dependency selection an explicit, reviewable part of each build/test contract and verify which variant is actually linked or loaded. Separate test and production artifacts, assert critical runtime wiring, and make substitutions narrowly scoped and failure-safe. Prefer injection or named adapters where proportionate, but preserve deterministic link seams when safer for procedural or embedded legacy code. Confirm the released artifact cannot silently resolve to test-only behavior.',
    exceptions:
        'A well-specified mock injection, a standard test module override or deterministic linker seam with visible configuration and verification is legitimate. Some procedural or embedded systems have no practical object-level injection mechanism; preserving a simple, explicit link seam can be the safest approach.',
    supportingPublications: ['xunit-test-patterns', 'working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
