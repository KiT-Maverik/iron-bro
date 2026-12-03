import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-010.md (original ID SEG-010). */
const signal = {
    slug: 'build-artifact-depends-on-untracked-inputs',
    name: 'Build Artifact Depends on Untracked Inputs',
    summary:
        'A supposedly incremental or cacheable build reads consequential inputs absent from its declared dependency or cache-key model.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A build target's output depends on a file, tool version, environment variable, generator output, compiler flag or other consequential input that its build graph or cache key does not account for. The build system may then reuse an obsolete artifact after the hidden input changes, or produce different results from supposedly identical target inputs. This is a correctness defect in _declared build dependencies_, not simply an inefficient cache configuration.",
    consequences:
        '- Cached or incremental builds ship stale outputs even though source or configuration changed.\n- Local, CI and remote builds disagree because the same declared inputs conceal different effective dependencies.\n- Developers distrust build results and compensate with full cleans, masking the underlying dependency-model weakness and increasing validation time.',
    detection:
        "1. Choose a concrete generated or compiled output expected to be incrementally rebuilt or safely reused from cache. Trace its actual reads (source, config, code generation, runtime/toolchain and environment) through the build rule and declared dependency graph.\n2. Identify a consequential input not represented in the target's tracked inputs, dependency closure or cache key. Verify whether changes to it invalidate the artifact as required.\n3. Where feasible, compare a clean rebuild against a warm-cache or incremental build after changing _only_ the suspected input, in a safe test environment. An output difference or stale reuse is strong evidence; document any unobserved input where reproduction is unavailable.\n4. Verify that the artifact is indeed claimed to be reusable/deterministic and the missing input affects correctness. Ordinary intentionally volatile build metadata or a deliberately always-run noncached task may not qualify.\n\n**Overlap:** CI-012 addresses inefficient or incorrectly configured cache _usage_; CI-010 addresses unstable validation _environment resolution_; DE-009 addresses unpinned _third-party dependencies_. Prefer SEG-010 when the specific failure is that an effective input is absent from the build dependency/cache model. Do not report multiple signals for one stale build artifact.",
    remediation:
        'Declare the missing input in the appropriate build target or task graph and include its stable identity or content digest in the invalidation key. Pin required tools and external artifacts; explicitly model generated resources and relevant environment values. Rebuild and compare warm/clean outputs, then add a regression check for the formerly invisible dependency. Use standard build-system capabilities instead of replacing the build system with ad hoc full rebuilds.',
    exceptions:
        'Some outputs intentionally include changing timestamps or unique IDs; they may be explicitly noncacheable or generated afresh. A task that correctly reruns on every invocation may not need a remote cache key. External resources may be consumed at runtime rather than as build inputs. Reproducibility is contextual: require an actual output/invalidation contract before treating every untracked environment variable as a defect.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
