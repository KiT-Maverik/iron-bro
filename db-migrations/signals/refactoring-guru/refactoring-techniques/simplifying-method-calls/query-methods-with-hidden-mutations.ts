import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/query-methods-with-hidden-mutations.md; historical RG-RT-018 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-query-methods-with-hidden-mutations',
    name: 'Query Methods With Hidden Mutations',
    summary:
        'An apparently read-only operation also changes domain state in ways its consumers cannot reasonably anticipate.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A method returns information while silently modifying persistent domain state, such as `getInvoiceTotal()` also marking the invoice approved. A caller wanting to inspect a value unknowingly performs a command. The smell concerns surprising **semantic** mutation, not harmless memoization with equivalent observable results.',
    consequences:
        'Repeated reads may no longer be idempotent; diagnostics, rendering, retries and tests can trigger state transitions. Access control and transaction boundaries become hard to reason about when a read path writes data.',
    detection:
        'The second edition illustrates a `set(name, value)` operation returning a boolean: in `if (set(...))`, the call reads as a query although it changes state, inviting a wrong interpretation of the condition. The same section explicitly accepts convenient atomic operations like `stack.pop()`, and explains how splitting an atomic read-and-remove can introduce races. Report only when a reasonable consumer cannot infer the mutation, not whenever a method mutates and returns a value. \nInspect call sites, invoked collaborators, database writes, emitted events and mutation of externally observable fields. Check whether consumers reasonably expect a pure query and whether an independent state change needs its own authorization, timing or failure handling. Reproduce a repeated-read scenario or a call from a supposedly read-only context. Do not equate all internal caching or iterator advancement with a violation.',
    remediation:
        'Apply **Separate Query from Modifier**: provide a read method returning the required value and a distinct command that performs the state transition, with names and contracts indicating their effects. Move side effects to an explicit workflow step, and verify ordering, transactions, authorization and backward compatibility. Add regression tests showing that a read cannot change domain state and that the command produces the intended mutation.',
    exceptions:
        'Atomic operations such as queue dequeue, cursor next, transaction commit-and-return, and documented read-through caching deliberately combine return values with state changes. Splitting them can break essential atomicity; preserve such APIs when their contract makes the effect explicit.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-separate-query-from-modifier', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
