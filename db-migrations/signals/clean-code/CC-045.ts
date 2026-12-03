import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-045.md; database identity is allocated on import. */
const signal = {
    slug: 'closely-related-implementation-scattered-without-a-useful-boundary',
    name: 'Closely Related Implementation Scattered Without a Useful Boundary',
    summary:
        'Functions or state that must be understood and changed together are separated across unrelated code locations, causing unnecessary navigation or incomplete edits.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A small, cohesive operation is split into pieces that are physically or structurally difficult to discover from its primary call site. Closely related helpers, state, or variants are placed far away in an unrelated section or module without a stable interface, dependency direction or reuse justification. A maintainer must repeatedly jump through unrelated implementation to reconstruct one concept. Clean Code's **vertical distance** guidance concerns the discoverability of related executable code; it is not a mandate to put all code in one file or that every called function literally follow its caller. Chapter 6 of the second edition demonstrates that scattered declarations, distant dependencies, and separated variants make one coherent implementation harder to scan, while grouping conceptually related declarations and placing callers near callees supports comprehension.",
    consequences:
        "- Changes that should be local require searches across unrelated functions or modules and can miss one related case.\n- Reviewers and AI agents may infer an incomplete operation because a relevant helper or invariant is not discoverable from the normal navigation path.\n- Scattered implementations obscure a cohesive feature's state transitions, increasing review effort without useful encapsulation.",
    detection:
        "Pick a real change or review task and trace how a maintainer reaches the operation's related helpers, state and variants from the normal entry point. Confirm a material navigation or change-locality problem: relevant behavior is separated without a clear module contract, imports obscure ownership, or a hidden cross-call invariant forces repeated searching. Check whether related edits are being missed or unrelated modules must be opened to understand one cohesive behavior.\n\nChapters 6, 7, 10 and 11 discuss discoverable source order and concept proximity, but do not require caller-above-callee layout or one file per concept. The debate appendix adds a stronger diagnostic example: the prime-generator helper relies on a monotonic state precondition established elsewhere. Test whether making that requirement explicit or revising the boundary would help; physical proximity alone cannot fix a hidden invariant. Chapter 24's discoverable use cases likewise do not dictate a folder layout.\n\nAccount for IDE navigation, explicit exports, stable layering, shared library boundaries and colocated tests that already provide a clear discovery path. Distinguish **DO-002** (remote operational documentation), **AR-004** (repository organization), **AR-005** (mixed independent responsibilities) and **CC-018** (hidden call-order preconditions). Do not report physical distance or helper count as a defect in isolation.",
    remediation:
        'Group functionally cohesive helpers and their direct state near the operation that owns them, or provide a clear, narrowly scoped module boundary and intuitive imports. Keep higher-level orchestration discoverable before low-level details where the language allows it. A caller-above-callee arrangement, nearby declarations and grouped operation variants are helpful **when** they make an actual relationship easier to follow; their absence is not a finding if tooling, language conventions or meaningful module boundaries already make the relationship clear. Preserve encapsulation, independent tests and meaningful reuse; do not copy common helpers into every caller simply to reduce navigation distance. Verify integration behavior when moving definitions or modules.',
    exceptions:
        'Large codebases, generated sources, domain-layer separations, shared libraries, IDE navigation and a deliberate feature-based project layout often distribute related code appropriately. Long physical distance alone is not a defect. Keep stable public contracts separate from implementation and avoid making one monolithic source file to satisfy a positional convention.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e', 'a-philosophy-of-software-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'a-philosophy-of-software-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
