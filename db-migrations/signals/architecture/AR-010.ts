import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'speculative-functionality',
    name: 'Speculative Functionality',
    summary: 'Code includes hypothetical modes, options, and extensibility that no current requirement needs.',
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
    problem: `A public interface, configuration or implementation includes modes, feature flags, extension hooks or branches intended solely for hypothetical future use. No present consumer, committed requirement or compatibility obligation justifies the extra surface. The issue is **avoidable speculative behavior**, not the mere existence of optional behavior.`,
    consequences: `- Unused variants expand behavior combinations, maintenance and test obligations without corresponding product value.
- Prematurely exported options can become accidental compatibility commitments if consumers begin relying on them.
- Conditional paths and abstraction layers obscure the supported flow and complicate focused changes.`,
    detection: `1. Identify the proposed speculative flag, interface entry, hook or branch and trace its callers, configuration, tests, deployment entrypoints and exports.
2. Determine whether it has a supported consumer, a committed delivery requirement or an external compatibility obligation. Missing local references do not prove disuse when consumers may be external or dynamically registered.
3. Establish a concrete cost in extra states, maintenance, dependencies or confusing implementation paths. A large number of options is only an investigation clue.
4. Distinguish from APB-007: this signal concerns **unsupported hypothetical variants**; APB-007 concerns a broad contract that imposes unrelated obligations on _actual_ consumers. Do not report both for one root cause.

The book cautions that introducing an association table solely for hypothetical future many-to-many cardinality can overbuild a genuinely one-to-many schema. Confirm actual upcoming cardinality and relationship-attribute requirements and concrete join cost before recommending simplification.`,
    remediation: `Remove or postpone unsupported branches only after checking callers and compatibility. Deprecate public options with a migration plan instead of silently deleting them. Preserve a design note or backlog item rather than unnecessary executable scaffolding. Verify supported behavior, defaults and API compatibility after simplification.`,
    exceptions: `Scheduled functionality, extension contracts, staged releases, rollback controls and compatibility commitments can justify temporarily unused paths. A small optional capability with negligible maintenance cost need not be removed. Favor an intentionally maintained extension seam when its documented benefits outweigh its cost.`,
    supportingPublications: ['refactoring-databases', 'antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'refactoring-databases',
    'antipatterns-1998',
] as const satisfies readonly SignalSetSlug[];
export default signal;
