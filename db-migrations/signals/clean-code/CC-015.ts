import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-015.md; database identity is allocated on import. */
const signal = {
    slug: 'imprecise-arithmetic-in-monetary-calculations',
    name: 'Imprecise Arithmetic in Monetary Calculations',
    summary:
        "Money is represented or aggregated using arithmetic whose precision and rounding behavior conflict with the domain's financial contract.",
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Business logic calculates, stores, or compares monetary values with numeric representations or operations that cannot reliably preserve the required decimal precision, currency scale, or rounding rules. Binary floating-point operations on decimal fractions are a common instance, but the issue is **an observable mismatch with a monetary contract**, not the presence of a floating-point type in a codebase.',
    consequences:
        '- Summed totals, tax calculations, fee distributions, or comparisons can differ by small amounts that accumulate or cross a rounding boundary.\n- Persisted values and third-party settlement amounts may disagree.\n- Different services may apply inconsistent currency scales or rounding policies.',
    detection:
        '**Currency-context loss (Secure by Design, Chapter 12):** Check whether money amounts carry or are immutably bound to denomination: summing dollars and tolars produces a meaningless result even with exact decimal arithmetic. Looking up currency from a supplier’s *current* country mapping when paying a historical order can silently change the obligation after a currency transition. Validate historical exchange/denomination semantics and do not conflate this with binary-floating-point rounding. If solely an API wire-contract issue, use API-031.\nTrace money values from external inputs through storage, calculations, serialization, and presentation. Establish currency, fractional unit, maximum magnitude, legally or contractually required rounding points and mode. Inspect use of binary floating point for repeated decimal arithmetic, cross-currency conversion, direct equality checks, implicit conversions and serialization. Construct representative fractional examples and compare results to the authoritative monetary rules. **Confirm** a plausible correctness or auditability problem; floating point used only for approximate analytical display is not automatically a defect. Do not infer a universal two-decimal currency scale.',
    remediation:
        'Use validated fixed-point minor units, a suitable decimal type, or a domain Money value with explicit currency and rounding semantics. Define where rounding occurs, prevent accidental currency mixing, and check magnitude/overflow bounds. Migrate stored representations carefully and test fractional, negative, large, tax and allocation cases against known expected results. An integer representation must carry its scale to avoid new errors.',
    exceptions:
        'Display-only estimates, scientific analysis, or domain-approved approximate forecasts may permit floating point within quantified tolerances. Some financial libraries implement valid compensating precision strategies; evaluate their documented invariants rather than banning a language type.',
    supportingPublications: ['secure-by-design', 'clean-code-1e', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'clean-code-1e',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
