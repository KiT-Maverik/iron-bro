import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-005.md (original ID SEG-005). */
const signal = {
    slug: 'unreviewable-mixed-concern-change-set',
    name: 'Unreviewable Mixed-Concern Change Set',
    summary:
        'A single proposed change combines separable concerns such that reviewers cannot assess or reverse the main behavior without unrelated work.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A pull request or equivalent change set bundles multiple independently deliverable behavioral changes, broad cleanup and unrelated refactoring into one review unit. The combined diff obscures the rationale and verification scope of each concern and makes rollback of a faulty component unnecessarily disruptive. The issue is **inseparable review and deployment scope**, not raw lines changed.',
    consequences:
        '- Reviewers cannot readily distinguish the intended effect of each change from incidental edits, increasing missed regressions and review latency.\n- One failing behavior may require reverting unrelated valid work, delaying fixes and complicating blame analysis.\n- Testing and approval responsibility become ambiguous when the change crosses independent subsystems without a single coherent outcome.',
    detection:
        "1. Examine the actual diff and associated description, not just total file or line counts. Group edits by behavior, dependency, migration step and independently reviewable outcome.\n2. Identify at least two unrelated change drivers whose edits and tests could be assessed and delivered separately without violating compatibility or creating unsafe intermediate states.\n3. Verify a material review or rollback consequence: unrelated behavior obscures tests, review context, ownership or revert boundaries. A large generated rename with one mechanical invariant is not automatically mixed-concern.\n4. Check whether stacked PRs, logical commits, feature flags or an integration plan already make the pieces reviewable. Avoid a fixed-size threshold from another organization's workflow.\n\nDistinguish GH-002 (missing task specification), GH-004 (missing decision rationale) and GH-006 (naming conventions). This signal concerns the _coupling of distinct changes_, even when the PR is well described.",
    remediation:
        'Separate independently deployable concerns into focused PRs or stacked changes with explicit dependencies and appropriate tests. Keep behavior-preserving refactors, migrations and feature changes distinguishable when it helps review and rollback. For genuinely atomic multi-component operations, preserve a coherent unit and provide a navigable change map, migration order, validation evidence and rollback plan rather than forcing unsafe splits.',
    exceptions:
        'Cross-cutting migrations, coordinated protocol changes and automated repository-wide edits can require large atomic patches. Small changes can also be misleadingly fragmented when context is lost across many untracked steps. A simple size limit, extra files, or work spanning multiple packages alone is not proof of an unreviewable change.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
