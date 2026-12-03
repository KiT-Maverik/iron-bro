import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'parallel-implementations',
    name: 'Parallel Implementations',
    summary: 'New implementations duplicate functionality already available in the repository.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A new helper, module, component or service independently implements behavior that the repository already provides through a usable, compatible abstraction. The concern is duplicated ownership and future drift, not textual resemblance: separate implementations may be required by distinct contracts or deployments.`,
    consequences: `- Fixes to shared behavior can reach one implementation but not the other, leading to inconsistent results.
- Maintainers and coding agents have multiple plausible but divergent reference implementations; duplicated tests and migration effort can grow.`,
    detection: `- Identify a new or revised implementation and search the repository for existing providers of the same observable behavior, interface and lifecycle, including reusable internal modules and design-system components.
- Compare input/output semantics, error handling, state ownership, supported environments and actual callers. Verify that an existing implementation could safely satisfy the new requirement rather than relying on filename or structural similarity.
- Report only avoidable, independently maintained duplicate behavior with a plausible shared owner. If differences are contractual, performance-critical or isolation-driven, explain why both are needed. Distinguish this signal from textual duplicate code smells; issue one finding per underlying duplication.

**Cut-and-Paste Programming (Brown et al., Chapter 5):** Compare copied code paths that now implement the same functional contract. Confirm that fixes must be repeated in separate owners or that behavior drifts, rather than relying on text similarity. Purely duplicated statements with no independent implementation ownership are more precisely represented by the existing Refactoring.Guru Duplicate Code signal under active PR #30; do not report both for the same unshared logic.

**Reuse existing designs before reimplementing (Brown et al., Chapter 6):** Check established services and stable legacy interfaces, not only same-named utility functions, before calling a new implementation independently necessary. Compare actual semantics and migration constraints; reusing a system is not justified if it would create unsafe coupling or the existing design cannot meet the new requirement. The book's _architecture mining_ is an investigation option, not a requirement to introduce shared abstractions across unrelated domains.`,
    remediation: `- Reuse or extend the established implementation when its contract fits, then remove redundant paths and update callers and tests.
- If a shared component needs different behavior, introduce a clear composition/variation boundary rather than copying the entire implementation.
- Validate representative existing and new consumers before consolidation, especially when changes alter lifecycle, public API or style behavior.`,
    exceptions: `- Independent implementations may be justified for isolation, distinct trust or runtime boundaries, compatibility constraints, performance, or intentionally different semantics.
- Shared code is not automatically preferable if the abstraction would couple unrelated domains or complicate independent evolution.`,
    supportingPublications: [
        'agent05-martinfowler-exploring-gen-ai-13-role-of-developer-skills-html-recntb',
        'agent05-blog-11-building-ai-agents-in-kotlin-part-1-a-minimal-coding-agent-1g0x0lz',
        'antipatterns-1998',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
