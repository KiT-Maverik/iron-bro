import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-001.md; database identity is allocated on import. */
const signal = {
    slug: 'fragmented-build-entry-point',
    name: 'Fragmented Build Entry Point',
    summary:
        'A standard reproducible build requires an undocumented sequence of independent commands or manual artifact assembly.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd', 'tooling'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A supported project build can succeed only if a developer or agent remembers an undocumented sequence of package builds, code-generation commands, file copies, or dependency downloads in the correct order. The problem is not a complex build internally; it is an unreliable **public build entry point** that delegates dependency ordering and prerequisite discovery to the caller.',
    consequences:
        '- Fresh checkouts and CI runners can produce different results depending on hidden prior setup.\n- A missed step can yield stale generated artifacts or binaries that look valid but do not correspond to the current sources.\n- Changes to the build graph require manual updates to instructions and agent workflows.',
    detection:
        'From the documented supported checkout state, find the documented command for producing the intended deliverable. Check whether one stable command orchestrates every deterministic prerequisite, including generation and dependency ordering. Reproduce in a clean environment where feasible, and inspect CI for manually repeated command sequences that compensate for an absent build entry point. **Confirm** that a required manual sequence is operationally fragile; a wrapper script that reliably orchestrates several internal tools is not a defect. Distinguish this from **TL-009**, which concerns preparing the developer environment, and **CI-007**, which concerns monorepo orchestration efficiency.',
    remediation:
        'Expose a canonical build command, such as an appropriate package script or build target, and compose its required subtasks through the existing build system rather than duplicating a custom scheduler. Make prerequisites explicit and reproducible, keep outputs deterministic, and test the command from a clean checkout. Document distinct targets only where they produce intentionally different artifacts.',
    exceptions:
        'Interactive secrets provisioning, privileged environment setup and optional release/signing stages may need explicit separate steps. Different build variants can reasonably have different entry points; a single universal command is not required when the distinction is intentional and documented.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
