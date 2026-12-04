import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'conflated-domain-semantics-across-context-boundaries',
    name: 'Conflated Domain Semantics Across Context Boundaries',
    summary:
        'Shared domain models or direct event mappings treat distinct business meanings as equivalent, allowing locally valid messages or changes to violate another context’s invariants.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Two independently evolving business contexts share one domain representation **or directly map same-named events across their boundary**, despite different meanings, lifecycle stages or invariants. A change that is valid for one context then becomes a hidden behavioral change in another. In _Secure by Design_, Shipping and Finance use different meanings of \`Order\` and its prices (Chapter 3). The bank giro case (Chapter 11) demonstrates a related semantic mismatch: a bank’s \`Payment\` event means a transfer is _registered_, but internal Finance/Policy contexts treat it as completed payment and issue coverage before \`Confirm\`. The individual protocols can be syntactically valid while their business mapping is wrong.

This is a **semantic ownership or translation mismatch**, not an objection to code reuse or shared types as such. It differs from multiple independently maintained sources of truth (AR-015): here a _single_ shared representation incorrectly pretends that two distinct concepts are one.`,
    consequences: `- A context-local feature change silently alters financial totals, authorization rules, state transitions or other business integrity checks elsewhere.
- Unused or conflicting fields accumulate in a lowest-common-denominator model, obscuring who owns each rule.
- A single validation or serialization contract appears type-correct but cannot preserve both contexts' different semantics.`,
    detection: `1. Identify producer and consumer contexts, the precise meanings and lifecycle stages of transferred fields or events, and each consequential downstream business precondition; service/team names alone do not establish different semantics.
2. Trace shared DTOs, domain entities, schemas, _event-to-domain mappings_, constructors and shared library versioning across those contexts. Look for context-specific conditional branches, fields meaningful only to one consumer, or updates made for one workflow that affect another.
3. Trace one concrete field, event or operation end to end (for example, displayed price versus charged amount, or bank \`Payment\` registration versus confirmed funds transfer). Compare the semantics and invariants that each context requires, including transformations at the boundary.
4. Confirm a plausible or reproduced cross-context mismatch and that the shared representation or unchecked semantic mapping is its causal mechanism. A shared stable wire envelope or genuinely common value object does not qualify.
5. Before reporting, distinguish deliberate anti-corruption translation or versioned integration contracts from accidental sharing of one domain model. Do not flag duplication of a field name without divergent meaning.`,
    remediation: `Let each context own its domain terminology, constraints and operations. Translate both models and event lifecycles at an explicit integration boundary; test delayed, failed and terminal messages before downstream side effects. In the book’s insurance case, a \`PolicyPayment\` should be emitted only after a cash receipt or bank confirmation, not mere bank registration. Reuse common transport structures or immutable value objects only where their meaning and evolution contract are genuinely shared. Avoid an unnecessary microservice split merely to obtain separate domain models.`,
    exceptions: `A cohesive domain with consistent semantics can legitimately use one shared model, including across modules or services managed together. Public standardized identifiers, immutable primitives and consciously versioned contracts can be shared without conflating business rules. Deliberate synchronization among contexts is not itself a finding.`,
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
