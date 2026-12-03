import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-004.md. */
const signal = {
    slug: 'unnecessary-build-scope',
    name: 'Unnecessary Build Scope',
    summary: 'CI builds unrelated packages instead of affected packages and required dependencies.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A CI job or build orchestration builds packages that are not needed for its validation objective, changed inputs, affected consumers or required dependency closure.',
    consequences:
        'For a change confined to one workspace, rebuilding unrelated packages consumes runner CPU, network transfer and cache storage without improving coverage of the affected dependency graph. Queuing and running these unnecessary targets delays feedback to developers and coding agents. The risk grows with repository size; shared-library changes may still justify broad validation.',
    detection:
        "Inspect each job's build command, workspace filters, dependency graph and actual executed build tasks. Compare the packages built with those required by the job's objective and the affected dependency closure; include affected consumers when their validation is required. Identify unnecessary builds rather than assuming every unchanged package is irrelevant.\n\nA related but distinct problem in Chapter 7 is source-level compilation fan-out: an implementation change forces consumers to rebuild because of avoidable concrete dependencies. If the build tool correctly follows those edges, investigate LC-005 rather than blaming CI filters. Use actual dependency graphs and timings to establish whether the build scope is unnecessary.\n\n**Distributed-build graph check (Software Engineering at Google, Ch. 1):** A faster shared build system can conceal unnecessary dependency edges because individual developers no longer feel their full cost. Inspect the actual task graph and executed targets to establish avoidable fan-out, then distinguish it from required changed-package consumers and legitimate full validation. Distributed execution itself is not a defect; the actionable issue is demonstrably wasted work.",
    remediation:
        "Scope build tasks to the job's validation objective and affected packages, including required dependencies and consumers as appropriate. Use reliable workspace metadata and dependency-aware tooling rather than indiscriminate whole-repository builds.",
    exceptions:
        'Full monorepo builds are appropriate for production baselines, broad infrastructure changes or contracts requiring repository-wide validation. Some unchanged packages must still be built to supply required dependencies.',
    supportingPublications: [
        'software-engineering-at-google',
        'working-effectively-with-legacy-code',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'software-engineering-at-google',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
