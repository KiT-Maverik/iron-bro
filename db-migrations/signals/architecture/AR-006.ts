import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'architectural-inconsistency',
    name: 'Architectural Inconsistency',
    summary:
        'Equivalent responsibilities follow unjustifiably different implementation patterns, naming and code organization, providing contradictory examples to coding agents.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Modules with equivalent responsibilities follow inconsistent architectural patterns, implementation approaches, file naming or code organization without a meaningful domain, lifecycle or runtime justification. Agents that use existing implementations as reference examples receive contradictory guidance even when individual modules work correctly.`,
    consequences: `- Agents may select and reproduce an incidental, exceptional or obsolete pattern instead of the intended convention.
- Inconsistent implementations increase the effort needed to infer repository conventions, navigate code, review changes and maintain equivalent modules.
- Reproduction of conflicting examples can compound architectural divergence over successive changes.`,
    detection: `**Expectation-based architecture check (Tornhill, Chapter 10):** Identify a genuine project principle such as consistent error handling, a common data-access policy, or an explicitly selected pipes-and-filters/layered architecture. Compare *equivalent* implementations against that intended principle rather than against an aesthetic preference. Where the repository has different error policies or access patterns without a domain-specific reason, verify that developers must learn incompatible rules for the same responsibility. Temporal co-change between supposedly independent stages may guide the investigation but requires a concrete violated boundary or duplicated decision before it becomes a finding (pp. 108–116). If the actual issue is an **implicit cross-boundary change obligation**, prefer YCS-002; if it is an unjustified variant in how equal responsibilities are handled, keep this AR-006 signal. The source's metaphor of 'beauty' is a contextual cognitive heuristic, not a requirement for visual uniformity.

Compare representative modules with equivalent responsibilities for differences in implementation patterns, naming, file organization and contracts. Check whether names use the established domain vocabulary and relevant standard framework conventions (N3), rather than inventing synonyms for the same operation. In Chapter 4 of the second edition, the author discusses using one word for one concept across modules (rather than treating amount/fee/price/cost as arbitrary interchangeable terms), while retaining distinct names when the underlying semantics actually differ. Compare actual semantics before recommending uniform names: using the same verb for meaningfully different operations can itself mislead callers (Chapter 2). Chapter 6 of the second edition argues for one agreed team formatting convention encoded in an automated formatter: indentation, blank lines and declaration positions are **communication conventions** whose meaning should remain predictable across files. Check whether the team’s configured formatter already normalizes visual style; purely cosmetic differences need not be agent-level review findings. A genuine issue requires evidence that contradictory layout conventions obscure block scopes, conceptual groupings, or the intended canonical examples, rather than an agent disliking brace style or an arbitrary line limit. Establish whether differences serve genuine requirements or represent unjustified divergence. Examine which existing files an agent would plausibly use as examples for new work and whether those examples communicate consistent conventions. Treat conflicting examples as a risk signal without claiming a measured effect on agent accuracy.

Distinction: AR-004 concerns predictable project structure relative to stack conventions; AR-007 concerns the ability to identify authoritative reference implementations. Architectural inconsistency can exist even when canonical examples are documented, and missing canonical examples can occur without significant inconsistency.

**Architectural drift (Feathers, Chapter 17):** Compare a feature's actual ownership and dependencies with the team's account of where its responsibility belongs. Historical 'hack points' can accumulate unrelated behavior when conceptual boundaries are forgotten. Confirm specific inconsistent placement, contractual divergence or change fan-out; an absent diagram, simplified narrative or deliberate documented exception is insufficient.

Compare representative modules with equivalent responsibilities for differences in implementation patterns, naming, file organization and contracts. Also map the responsibilities and access rules of the major components: where roles are unclear, inspect actual dependency and request paths before claiming architectural drift. A missing diagram or an implicit layered structure is not by itself a confirmed defect. Establish whether differences serve genuine requirements or represent unjustified divergence. Examine which existing files an agent would plausibly use as examples for new work and whether those examples communicate consistent conventions. Treat conflicting examples as a risk signal without claiming a measured effect on agent accuracy. Confirm a concrete inconsistency by following comparable operations through their actual boundaries and checking whether the divergence creates duplicated maintenance paths, incompatible contracts or ambiguous guidance for new work.

**Semantic consistency check (Ousterhout, Chapter 17):** compare operations with truly equivalent domain roles, invariants and lifecycle requirements. Identify differences in naming, interface behavior, structural patterns or invariant enforcement that cause a maintainer to infer the wrong familiar contract or require needless relearning. Check whether canonical examples, tests, linting or types communicate the intended convention. However, consistency is not uniformity: dissimilar concepts must remain distinguishable, and new conventions may be warranted when evidence justifies a coordinated migration. Do not flag harmless style variation or require unrelated domains to use the same design.

**Enterprise coordination and Jumble (Brown et al., Chapter 6):** Compare otherwise equivalent subsystem interfaces, data exchange contracts and deployment conventions across services that must interoperate. Follow actual code and schema conversion paths to determine whether domain-specific details are unintentionally mixed into common interfaces or teams use incompatible conventions for the same shared responsibility. Establish a concrete consumer-change or compatibility impact before proposing alignment. Different bounded contexts and deliberately independent technology choices are legitimate; lack of centralized enterprise standardization alone is not a defect.`,
    remediation: `Unify conventions and implementation patterns for equivalent responsibilities where justified. Prefer repository-standard formatters for spacing/indentation and agreed terminology for equivalent operations rather than ad hoc comments demanding personal stylistic preferences. For format-only divergence, first run or configure the canonical autoformatter; do not propose a manual redesign, new abstraction or second style guide just to restate tool rules. Align existing implementations, naming and code organization with the intended architecture, and identify maintained reference examples when needed. Keep genuinely distinct architectural approaches explicit and scoped rather than imposing uniformity across unrelated domains.

Unify conventions and implementation patterns for equivalent responsibilities where justified. Align existing implementations, naming and code organization with the intended architecture, and identify maintained reference examples when needed. Keep genuinely distinct architectural approaches explicit and scoped rather than imposing uniformity across unrelated domains. When converging implementations, migrate callers deliberately and verify contract tests and dependency rules; do not mechanically refactor stable modules merely to look alike.`,
    exceptions: `A deliberate exception to a layered or pipes-and-filters design is not inherently wrong: assess actual client needs, bounded contexts, performance and evolution before demanding identical patterns. The book treats architecture patterns as guides that require judgment, not universally applicable rules (Chapter 10, pp. 115–116).

Different domains, performance needs, runtime environments or other meaningful constraints can justify different patterns. Transitional inconsistencies during a documented migration may be acceptable when canonical and legacy approaches are clearly distinguished. Uniformity is not an end in itself.`,
    supportingPublications: [
        'software-engineering-at-google',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'agent05-github-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md-1i802mu',
        'working-effectively-with-legacy-code',
        'software-architecture-patterns',
        'agent05-github-about-lessons-in-spec-coding-md-19suyzc',
        'agent05-engineering-ml-applications-thin-orchestrator-ai-agent-architecture-izofsg',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'working-effectively-with-legacy-code',
    'software-architecture-patterns',
    'company-meta',
    'a-philosophy-of-software-design',
    'antipatterns-1998',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
