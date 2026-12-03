import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-019.md; database identity is allocated on import. */
const signal = {
    slug: 'mixed-abstraction-levels-within-an-operation',
    name: 'Mixed Abstraction Levels Within an Operation',
    summary:
        'One cohesive operation mixes high-level domain steps with lower-level protocol, encoding or formatting mechanics that obscure its intent.',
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
        "A function intended to express a meaningful operation repeatedly alternates between that operation's conceptual steps and low-level syntax, serialization, string manipulation, or implementation mechanics. For example, a report-rendering operation combines decisions about what to render with hand-built protocol fragments even though the project already has an appropriate structured renderer. This is a **specific breach of a useful abstraction boundary**, not an argument that every function must contain only calls or that all low-level operations must be hidden.",
    consequences:
        '- Readers have to reconstruct the domain operation while inspecting unrelated formatting or infrastructure details.\n- A protocol or serialization change forces edits inside business logic and can be inconsistently applied.\n- Focused tests become harder to design because an otherwise cohesive operation owns multiple abstraction layers.',
    detection:
        'Chapter 21 compares a declarative data-processing pipeline with a procedural expansion and observes that **dense inline lambdas** can require readers to descend into details on every step. Named predicates or transformation helpers can restore a coherent high-level narrative, provided they have semantic value; a short idiomatic inline callback is not automatically a defect.\n\nThe second-edition rental-statement example begins with a function that interleaves account totals, product-type pricing branches and output formatting (Chapter 7), then Chapter 11 calls this alternation an **abstraction roller coaster**. Confirm that readers must repeatedly descend into mechanics while following a policy step. The source itself allows exceptions for concise operations: one nested calculation or an intentional low-level algorithm does not establish a defect. \nIdentify the operation promised by the function name and the level of detail needed to understand it. Chapter 3 recommends a readable high-to-low explanation, but first check whether a candidate lower-level step is an independent concept and whether a tiny wrapper would merely force navigation. Mark statements expressing business/algorithmic decisions versus mechanics such as delimiter placement, wire syntax, buffer operations, and framework protocol handling. Check whether existing domain helpers or safe standard APIs own the lower-level concern and whether direct mixing has caused real confusion, duplication, or erroneous behavior. **Confirm** a maintainability or correctness consequence; a clear short transformation using simple syntax is not enough. Distinguish from AR-005, which concerns **independently meaningful responsibilities** in one function, and CC-008, which concerns a base abstraction exposing implementation-specific capabilities.',
    remediation:
        'When the code benefits from a top-down narrative, order cohesive high-level steps so they can be read without mentally simulating the lower-level details. Keep the orchestration at its own conceptual level and move a genuine lower-level concern to the smallest suitable dedicated function, value type, serializer, or existing standard library API. Use descriptive names that state the domain operation and avoid wrappers that merely rename one obvious line. Chapter 15 explicitly revisits earlier extractions and inlines some helpers again when that makes the final `formatCompactedComparison` flow clearer; extraction is a reversible experiment, not a permanent structural mandate. Verify output compatibility, escaping and ordering, including relevant boundary cases, with existing tests.',
    exceptions:
        'Small cohesive algorithms often need ordinary arithmetic or string operations inline. Extracting every expression into a helper can create unnecessary indirection (see AR-020); a helper that was useful while reasoning through a refactor may appropriately be inlined again when its purpose becomes obvious; avoid decomposition when readers must jump across files to understand a simpler direct expression.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
