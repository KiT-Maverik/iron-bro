import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-047.md; database identity is allocated on import. */
const signal = {
    slug: 'empty-control-flow-body-masks-an-unintended-operation',
    name: 'Empty Control-Flow Body Masks an Unintended Operation',
    summary:
        'A visually inconspicuous empty loop or conditional body changes which statements execute, hiding a demonstrable logic error or nonterminating loop.',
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
        'A loop or conditional is terminated by an unnoticed empty statement, such as a trailing semicolon, and the programmer or reviewer believes the following statement belongs to that control-flow body. In a loop this can cause a busy wait, skipped processing, or a later statement executing only once instead of per iteration. In a conditional it can make the following statement unconditional. Clean Code discusses how invisible dummy scopes can mislead readers; the signal is the **actual mismatch between syntax and intended control flow**, not disapproval of whitespace or any intentional empty body.',
    consequences:
        '- An apparently guarded mutation may execute unconditionally or at the wrong iteration count.\n- An empty loop may repeatedly consume input, block indefinitely or starve other work.\n- Formatting and manual review can miss the exact binding of statements to control flow.',
    detection:
        'Inspect empty statements, unbraced control statements and adjacent indentation, especially `while (condition);`, `for (...);`, or `if (condition);` followed by executable statements. Use the parser/AST where available to determine what the compiler actually executes, then compare with surrounding intended behavior, caller contracts and tests. Trace one representative input to confirm an incorrect effect or plausible nontermination. **Do not flag every empty loop**: intentional polling, draining and low-level protocol patterns exist and should be visibly documented/guarded. Distinguish from **CC-006** (wrong boundary behavior), **CC-016** (concurrency race) and general formatting inconsistencies in AR-006.',
    remediation:
        'Correct control-flow grouping with explicit braces and appropriately scoped statements; remove an unintended semicolon or refactor the loop into a clearly named operation. For a genuinely intentional empty loop, make the no-op explicit and verify its exit behavior, cancellation and resource use. Add a regression test that would fail under the previous statement binding. Use standard formatter/linter rules to flag suspicious empty bodies if they already fit the project tooling, rather than inventing redundant custom analyzers.',
    exceptions:
        'Intentional empty loops and conditionals are sometimes legal and useful, especially in small systems code, synchronization primitives or stream draining. A visible explicit empty block with guaranteed termination is not this defect. Different indentation conventions alone are not sufficient evidence.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
