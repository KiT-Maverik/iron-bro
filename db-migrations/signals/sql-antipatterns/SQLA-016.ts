import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-016.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'full-result-randomization-for-small-samples',
    name: 'Full-Result Randomization for Small Samples',
    summary:
        'A frequently executed sample query randomizes a growing candidate population to return only a small number of records.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A random-selection path assigns a random value to every candidate row and orders by it, or materializes the entire population in application memory, although only one or a small sample is needed. Its cost scales with the eligible population rather than the requested sample size.',
    consequences:
        'Increasing population size increases scanning, random computation and sorting or memory cost; development fixtures may hide the eventual bottleneck. Replacing the query with an arbitrary fast method can introduce statistical bias.',
    detection:
        'Inspect generated SQL for ORDER BY random expressions and small LIMIT values, and trace application-side candidate loading. Measure rows examined, sort work, memory and latency at representative sizes; verify the eligible population, required distribution and sample size. A LIMIT may reduce sorting memory but does not necessarily avoid evaluating all candidates.',
    remediation:
        'Choose a strategy that preserves the sampling contract: a bounded candidate set, indexed key sampling where keys and eligibility allow it, an appropriate engine sampling feature, or a count-and-offset approach when its cost and snapshot semantics are acceptable. Consider streaming/reservoir sampling when scanning is necessary but materialization is not. Compare measured cost and sample quality; do not assume TABLESAMPLE guarantees uniform individual rows or exact sample size.',
    exceptions:
        'Small, bounded populations and infrequent operations may justify random ordering for its simplicity and distribution. Exact uniform samples from arbitrary filtered populations may legitimately require scanning. DB-002 covers unbounded application-side materialization; report that mechanism once.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
