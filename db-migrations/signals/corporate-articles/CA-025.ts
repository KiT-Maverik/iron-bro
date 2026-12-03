import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-025.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-out-of-scope-behavioral-changes',
    name: 'Out-of-Scope Behavioral Changes',
    summary:
        'A patch changes behavior unrelated to the authorized task without a necessary dependency or approved scope expansion.',
    source: 'ai',
    category: 'AIE',
    areas: ['agent-workflows', 'tests'],
    problem:
        'An agent asked for a targeted change also refactors other modules, modifies unrelated behavior, removes coverage or disables a flaky test. Its diff may still pass the available checks. Scope drift is a review risk only when the changed behavior is not a necessary consequence of the original work.',
    consequences:
        '- Unrelated regressions are hidden inside seemingly routine PRs.\n- Review effort and blast radius grow without a corresponding user requirement.',
    detection:
        "- Establish the task's authorized change scope and accepted behavior, then classify each modified source, test, fixture and configuration hunk by its relationship to the requested outcome.\n- Trace proposed changes outside the primary module to a concrete dependency or migration requirement; check whether they change observable behavior, remove tests or disable gates despite lacking scope approval.\n- Reproduce material effects with focused tests and, where appropriate, compare the before/after public contract. Report only unjustified behavior-affecting changes; legitimate mechanical follow-up edits and explicitly approved scope expansions are not defects.",
    remediation:
        '- Revert unrelated changes or split them into separately reviewed work; keep necessary dependent changes with an explicit explanation.\n- Use scope-aware review gates and regression tests for affected contracts, not just generic build success.',
    exceptions:
        '- Cross-cutting migrations, security fixes and required dependency updates legitimately affect many files.\n- Incidental cleanup is acceptable with documented review scope and controlled risk.',
    supportingPublications: ['spotify-coding-agent-feedback-loops'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-spotify'] as const satisfies readonly SignalSetSlug[];
export default signal;
