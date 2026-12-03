import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-007.md; database identity is allocated on import. */
const signal = {
    slug: 'unjustified-safety-check-suppression',
    name: 'Unjustified Safety Check Suppression',
    summary:
        'Checks intended to detect invalid or unsafe changes are bypassed without a validated replacement or a bounded exception.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['ci-cd', 'tests', 'types'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A code or configuration change disables a compiler diagnostic, runtime assertion, validation gate, test, lint rule or other protective check solely to avoid a reported failure. The signal is **loss of a meaningful guarantee without an equivalent safeguard**, not every intentionally suppressed warning.',
    consequences:
        '- An unresolved defect can enter production while CI reports success.\n- Repeated broad suppressions normalize unsafe patterns and obscure regressions.\n- Future changes lose diagnostics that would otherwise expose incompatible assumptions.',
    detection:
        "Compare the affected check's previous and current behavior in the diff. Determine what invariant it enforced, which failure motivated the suppression and whether an alternative check now proves the same requirement. Inspect broad `ignore` directives, compiler-warning disablement, removed schema validation, skipped tests and changed CI failure handling. **Confirm** that the bypass weakens a relevant safety property; no finding should rest on the presence of suppression syntax alone. A disabled test used to obtain green CI is more specifically covered by **TE-018**; do not report both for the same action without distinct evidence.",
    remediation:
        'Investigate the original failure and repair its cause. Reinstate the safeguard or substitute a narrower, explicitly justified control with coverage and a reviewable ownership rationale. For temporary suppressions, scope to the smallest location, document the reason and removal condition, and keep observable follow-up.',
    exceptions:
        'Verified false positives, intentionally unsupported target environments, controlled migration windows and measured performance constraints can justify suppressions when risks are understood and equivalent assurances remain. Local, audited compiler/linter exceptions are not inherently defects.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
