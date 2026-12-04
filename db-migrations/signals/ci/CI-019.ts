import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/ci/CI-019.md; independently assigned editorial identity. */
const signal = {
    slug: 'broken-required-ci-baseline-is-routinely-accepted',
    name: 'Broken Required CI Baseline Is Routinely Accepted',
    summary:
        'A repeatedly failing required validation signal is tolerated while integration or release continues, causing the quality gate to lose its protective meaning.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A check that is meant to protect a shared integration or release baseline remains red across unrelated revisions, yet the team repeatedly integrates or ships as though the gate were usable. Persistent failures become routine noise and new regressions cannot be distinguished from the old baseline. This signal is about the **loss of a required gate's meaning over time**; an individual assertion that is removed or diluted is primarily TE-018. Chapter 7 of *The Clean Coder* (pp. 110–111) warns against normalizing a failing CI build; Appendix A (p. 197) repeats the principle of prompt repair.",
    consequences:
        '- New regressions are hidden in an existing red baseline and no longer produce a distinguishable actionable signal.\n- Developers and agents cannot establish whether a particular change broke an already unreliable gate.\n- Release decisions lose an intended and formerly trusted verification barrier.',
    detection:
        'Review branch-protection settings, required status checks, merge/release history and a representative sequence of runs on distinct revisions. Demonstrate that a relevant shared gate repeatedly failed while unaffected work was integrated or released without a documented alternate protection. Determine whether the failure is a reproducible product defect, flaky test, infrastructure outage or blocked external service, and whether failures had an accountable owner, bounded exception and compensating validation. If a former required gate was removed or made optional, trace the actual policy change and its effect on assurance, but classify a specific test weakening primarily as TE-018.\n\nRequire **persistent ineffective enforcement**, not a single red run, a short repair window, an experimental intentionally nonblocking check, or a red badge on an unprotected development branch. Distinguish CI-009 (local/CI mismatch) and TE-019 (opaque retries concealing nondeterministic failures).\n**Known-failure baseline check (Software Engineering at Google, Chapter 23):** distinguish an ignored persistently failing required check from a deliberately quarantined nonblocking large test with a tracked issue, responsible owner and residual assurance. Inspect repeated CI/release history to verify whether the team can still recognize *new* regressions and whether disabled checks remain discoverable for repair. A known-failure list is not inherently evidence of a broken gate; an unbounded accumulation of forgotten failures that makes required validation misleading is. For a specific assertion bypassed to manufacture green, prefer TE-018.',
    remediation:
        'Make the baseline actionable again: fix or revert the root regression, correct the environment, or temporarily quarantine a precisely identified failure with owner, reason, bounded restoration condition and alternate verification. Restore appropriate branch-protection enforcement and require the active mandatory checks to pass before normal integration resumes. Preserve diagnostics for both old and newly introduced failures. Use distinct fast and comprehensive gates where justified instead of demanding every expensive suite at every draft commit.',
    exceptions:
        'Expected failure in experimental or intentionally nonblocking workflows, an active short-lived red build under repair, and a risk-approved incident response with equivalent temporary safeguards do not establish this signal. The book\'s "stop the presses" is a recommendation, not a universal rule that every test suite must run on every commit.',
    supportingPublications: ['software-engineering-at-google', 'the-clean-coder', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'software-engineering-at-google',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
