import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-010.md. */
const signal = {
    slug: 'non-reproducible-validation-environment',
    name: 'Non-Reproducible Validation Environment',
    summary: 'Unpinned runtimes, package managers, and tools cause environment-dependent results.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A supposedly repeatable validation gate resolves tools, dependencies, services or environment configuration differently across otherwise equivalent executions, without a defined compatibility or update policy. The same revision can therefore produce different results for reasons unrelated to a source change. **An unpinned dependency is a lead, not proof:** the issue requires an important uncontrolled source of variation.',
    consequences:
        '- Re-running the same commit can change pass/fail outcomes or generated artifacts when a floating tool or dependency version changes.\n- Results become difficult to reproduce and regressions difficult to attribute to a code change.\n- Developers may inadvertently validate a different combination of runtime, libraries or service behavior than the release will use.',
    detection:
        "Select a gate with a declared reproducibility expectation and compare executions against the same source revision. Inspect the resolved runtime/compiler/package-manager versions, transitive dependency lockfiles, container tags and digests, CI runner images, downloaded tools, timezone/locale, mutable fixtures, external services and dependency caches. Identify a specific variation capable of changing the outcome; where possible, reproduce it by resolving the gate twice or examining CI run manifests and lockfile history.\n\nAppendix A (p. 198) notes environment-related automatic-build failures, but does not establish that every such failure is version drift. Distinguish CI-009 (local/CI paths differ consistently) from **this signal's unstable resolution across otherwise equivalent runs**. Floating versions under an explicit compatibility-testing policy, with reported matrices and expected variation, are not inherently defective.\n**Live-backend variability check (Software Engineering at Google, Chapter 23):** for a validation gate intended to compare the same application revision across runs, inspect whether test success unexpectedly depends on mutable live services or data outside the declared test contract. Establish concrete cross-run variability from the external state before recommending a hermetic test backend, record/replay or controlled fixture. Production-facing probes and intentional integration tests may *need* live dependencies; in those cases label the scope and use an appropriate release tier rather than pretending they are fully reproducible. If a fake itself disagrees with the provider contract, prefer SEG-006.",
    remediation:
        'Pin or constrain the **relevant** toolchain/dependency versions, use committed lockfiles and immutable artifact digests where repeatability is required, and record resolved versions in CI diagnostics. Make updates deliberate and test them on a separate cadence or compatibility matrix. For mutable external services, use stable test doubles or contract fixtures where they provide faithful validation; retain explicit integration tests where real-service behavior matters. Re-run the same revision with clean resolution and representative caching to verify consistency.',
    exceptions:
        'Compatibility matrices, security-updated images and intentionally floating canary tests may need controlled variation. Fully hermetic environments are not always practical; require mitigation proportional to the demonstrated failure risk. A single flaky assertion or environment-specific defect without evidence of unstable resolution is not this signal.',
    supportingPublications: ['software-engineering-at-google', 'the-clean-coder', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'software-engineering-at-google',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
