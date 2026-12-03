import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-006.md; database identity is allocated on import. */
const signal = {
    slug: 'incorrect-or-unverified-boundary-behavior',
    name: 'Incorrect or Unverified Boundary Behavior',
    summary:
        'Implementation assumptions fail at relevant limits, transitions or corner cases, or such behavior is left materially unverified.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An implementation is correct for representative values but may fail where ranges begin or end, values are empty, counts cross thresholds, dates roll over, or exceptional states become reachable. The concern is a **specific plausible boundary behavior** supported by the contract and algorithm—not a blanket demand for tests of every conceivable input.',
    consequences:
        '- Off-by-one errors and incorrect range inclusivity cause failures only at rare or high-impact inputs.\n- Rollover, precision, encoding and empty-collection defects are difficult to diagnose after deployment.\n- Happy-path tests can create misleading confidence in an unverified algorithm.',
    detection:
        'Identify domain-defined bounds, sentinel values, transitions and the relevant data types. Inspect comparisons, loop termination, arithmetic and input validation at those points, then trace representative boundary inputs through actual code and tests. Look for minimal examples immediately below, at and above important thresholds. Chapter 16 shows a `getFollowingDayOfWeek` defect: when the requested weekday equals the base date\'s weekday, the method returns the base date rather than the *following* occurrence (December 25, 2004 versus January 1, 2005). Test the domain meaning of strict versus inclusive terms such as "next", "following", "previous" and "nearest", including week/year rollover. In Appendix B, the test asserting the Saturday *after* December 25, 2004 is commented out while adjacent ordinary following-weekday cases remain active (Listing B-4, p. 379). Inspect disabled tests that encode an otherwise clear boundary contract; they can be evidence of a known defect, not merely missing test coverage. **Confirm** an actual defect or a meaningful unverified risk; an absent test alone should be attributed to **TE-017** if that is the only actionable issue. Distinguish from generic negative-path coverage: a valid boundary input can also behave incorrectly.',
    remediation:
        "Correct the comparison or state transition using the domain's explicitly documented inclusivity and units. Add focused regression tests for both sides of each consequential boundary (T5), including equality at the boundary and transitions across calendar, range or state cycles, and property-based tests where they offer useful coverage. Clarify whether the API's contract is inclusive or strictly after/before; choosing `>` versus `>=` must follow that contract rather than stylistic preference. Prefer types and invariants that eliminate impossible inputs.",
    exceptions:
        'Unreachable states enforced by types or validated upstream do not require redundant per-function checks. Exhaustive enumeration of huge domains is unnecessary; prioritize credible high-risk boundaries and verify the assumptions that exclude others.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
