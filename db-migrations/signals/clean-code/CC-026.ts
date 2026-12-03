import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-026.md; database identity is allocated on import. */
const signal = {
    slug: 'scattered-boundary-calculations',
    name: 'Scattered Boundary Calculations',
    summary:
        'The same meaningful boundary or offset calculation is repeated across related expressions, hiding its role and risking inconsistent changes.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Several statements independently compute the same meaningful index, end position, inclusive/exclusive bound, cursor offset, or neighboring state from the same inputs. Each occurrence is superficially simple, such as `level + 1`, but its **shared conceptual role** is not explicit: one occurrence checks the next level while another passes it to a parser. If the computations diverge, the operation's boundary invariant can be violated. This is about **scattered ownership of a boundary concept**, not the mere presence of addition, subtraction, or a repeated literal.",
    consequences:
        '- A change to an indexing or range rule can be applied to one use but missed at another.\n- Readers must mentally prove that repeated expressions refer to the same boundary value, increasing review effort.\n- Off-by-one mistakes become easier to introduce when inclusive and exclusive interpretations are mixed.',
    detection:
        "Find a boundary-sensitive operation with multiple nearby or cross-module expressions deriving what appears to be the same next index, limit, or end offset. Trace their input values and units; confirm that they are intended to represent one invariant and are expected to change together. Look for names or types that clarify inclusivity, such as `exclusiveEnd` or `nextLevel`. Chapter 15's JUnit example distinguishes a one-based `suffixIndex` from a zero-based `suffixLength`; repeated `+1` adjustments obscured that semantic mismatch (pp. 261–262). Confirm whether repeated adjustments compensate for one incorrectly named or represented concept rather than one shared immutable arithmetic result. Check actual execution order and side effects before suggesting a shared variable. **Confirm** duplicated semantic responsibility or realistic divergence, not just two similar arithmetic expressions. A wrong boundary result is primarily covered by **CC-006**; a dense expression with obscured intermediate meanings can also be covered by **RG-RT-002**. Report only one primary defect unless independent evidence supports multiple findings.",
    remediation:
        'Calculate a stable boundary value once and give it a role-revealing name in the smallest useful scope, or centralize a domain-wide boundary rule at its true owner when several modules depend on it. Replace related uses consistently, preserving input snapshots, evaluation order and overflow behavior. In an indexing refactor, normalize the meaning and base of the underlying index/length before adjusting dependent predicates; inspect formerly meaningful guards that may become redundant or change truth values, and execute boundary tests after each step. Add tests at the relevant inclusive/exclusive edge when a correctness risk exists. Use an explicit index or range type when unit or boundary distinctions recur across APIs.',
    exceptions:
        'Tiny independent calculations with obvious meaning, expressions evaluated against intentionally different states, and values whose recomputation is required because inputs change should remain separate. Introducing a shared local variable that merely paraphrases one short expression without clarifying a relationship can reduce readability; see **AR-020**. A boundary calculation is not a defect solely because it contains `+1` or `-1`.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
