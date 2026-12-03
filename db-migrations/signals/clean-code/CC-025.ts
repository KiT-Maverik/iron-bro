import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-025.md; database identity is allocated on import. */
const signal = {
    slug: 'disabled-tests-conceal-an-unresolved-behavior-contract',
    name: 'Disabled Tests Conceal an Unresolved Behavior Contract',
    summary:
        'A skipped or ignored test represents an unresolved expected behavior but has no tracked decision, owner or condition for reactivation.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A disabled test encodes an unanswered question about what the product should do, but the uncertainty is no longer visible in a reliable requirements or task workflow. The test stays ignored, so CI does not enforce any behavior, while maintainers may mistake its presence for valid regression coverage. The book treats an ignored test as a sign that a behavioral ambiguity may need a decision; **the problem is untracked unresolved ambiguity**, not the temporary use of an ignored test itself.',
    consequences:
        '- Product and test behavior can drift because a disputed scenario remains unspecified.\n- Future changes may rely on an incorrect assumption about what the disabled test protects.\n- Ignored assertions accumulate without a responsible decision-maker or reactivation condition.',
    detection:
        "Find skipped, ignored or commented-out tests linked to unclear requirements rather than to known environment limitations. Appendix B includes both unresolved spelling expectations and a commented-out strict following-weekday assertion (Listing B-4, p. 379). **Separate unclear product policy from a known behavioral defect**: the latter belongs to a regression/negative-path coverage finding such as CC-006 or CC-023, not this ambiguity-specific signal. Read the test's expected behavior, its history and associated issue/decision records. Chapter 16 leaves tests for the abbreviations `tues` and `thurs` disabled because it is unclear whether that spelling should be supported; this illustrates genuine specification uncertainty, **not automatically a code defect**. Check whether the repository has an accountable decision process for that uncertainty and whether any supported caller relies on it. Determine whether product owners or domain experts have already resolved the ambiguity, whether the test is covered elsewhere and whether an explicit owner and follow-up exist. **Confirm** that a consequential supported behavior is unresolved and untracked. Distinguish from TE-018 (tests deliberately weakened to pass CI) and TE-019 (retries used to mask flakiness); one disabled test should not produce duplicate reports without independent issues.",
    remediation:
        "Record the precise requirement question and a decision owner in the project's canonical tracking workflow. Clarify expected behavior, then activate and update the test to match the agreed contract, or delete it if the behavior is intentionally unsupported. Avoid arbitrarily choosing a permissive or restrictive rule simply because one implementation is easy to write; the book's commented-out abbreviation tests do not themselves settle the correct product policy. Make ignored status, expiry or reactivation criteria discoverable; use a visible temporary marker where repository policy requires one. Preserve compatibility considerations when the outcome changes a public contract.",
    exceptions:
        'Temporarily disabled tests with approved rollout schedules, documented dependencies, known external blockers or explicit, owned requirement questions can be appropriate. A test excluded from a deliberately narrow fast tier but included in the required full gate is not an ignored test.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
