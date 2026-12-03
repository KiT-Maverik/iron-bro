import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-007.md. */
const signal = {
    slug: 'insufficient-monorepo-orchestration',
    name: 'Insufficient Monorepo Orchestration',
    summary: 'A growing monorepo lacks dependency-aware build and test orchestration appropriate to its workload.',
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
        "A monorepo's build and validation workload requires coordination across workspaces, but the repository lacks effective dependency-aware task orchestration, affected-work selection or caching where these would materially improve execution.",
    consequences:
        '- Tasks may run in inefficient order, repeat unnecessary work or require manual coordination, slowing feedback and increasing maintenance costs.',
    detection:
        "Inspect workspace dependency relationships, task execution, selection of affected packages, caching and scheduling. Establish which capabilities the workload actually requires and whether existing tooling supplies them. Distinguish missing orchestration from insufficient runner capacity and from unnecessary custom implementations of orchestration (CI-008).\n\n**Artifact graph check (Software Engineering at Google, Chapter 18):** for a representative code change, trace whether the orchestrator models build outputs and their actual dependency closure well enough to select necessary work, reuse safe results and execute independent targets. Compare a coarse module that forces broad rebuilds with a feasible finer-grained decomposition, but measure metadata/maintenance cost as well as real incremental benefit. The book's 1:1:1 example is a trade-off, not a required one-module-per-file rule. If a cacheable artifact has untracked effective inputs that make reuse incorrect, prefer SEG-010; this signal concerns missing or inappropriate orchestration capabilities at repository scale.",
    remediation:
        "Adopt or configure orchestration appropriate to the repository's workload, using existing workspace capabilities or maintained tools such as Turborepo or Nx where justified. Validate improvements through relevant measurements.",
    exceptions:
        'Small or simple monorepos may be adequately served by native workspace commands and straightforward scripts. A particular orchestrator is not mandatory, and its absence alone does not establish a defect.',
    supportingPublications: ['software-engineering-at-google', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'software-engineering-at-google',
] as const satisfies readonly SignalSetSlug[];
export default signal;
