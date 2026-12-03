import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-013.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'sql-predicates-ignore-unknown-value-semantics',
    name: 'SQL Predicates Ignore Unknown-Value Semantics',
    summary:
        'Nullable operands are handled as ordinary two-valued expressions, causing filtering, calculations or joins to violate the intended missing-value contract.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'SQL expressions treat NULL as zero, false, an empty string, or an ordinary comparable value. Equality/inequality against NULL, negated predicates over nullable fields, nullable bind parameters or scalar operations can produce UNKNOWN or NULL where code expects a Boolean or concrete result.',
    consequences:
        'Rows can silently disappear from filters or reports; concatenated text or numeric expressions can become NULL; totals and application decisions may no longer represent the intended population.',
    detection:
        "Inspect column nullability, outer joins, generated SQL and bound parameters. Build representative rows covering NULL and ordinary values and compare predicate inclusion, arithmetic, aggregates and display output with the domain contract. Check whether negation is intended as a true complement. Use the target engine's actual semantics; not every nullable predicate is incorrect.",
    remediation:
        'Express missing-value tests with IS NULL/IS NOT NULL and null-safe comparison or explicit predicates when required. Use COALESCE only where a specific replacement is semantically valid; distinguish zero from unknown in aggregates. Test nullable parameters, outer-join rows and absent values. Enforce NOT NULL only where the domain requires presence.',
    exceptions:
        'Excluding unknown values may be intended; NULL propagation may be correct when the result cannot be determined. Some engines or functions have different null-handling behavior. Do not automatically replace all NULLs with defaults.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
