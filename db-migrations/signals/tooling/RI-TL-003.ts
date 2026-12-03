import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/RI-TL-003.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-replicated-service-configuration-drifts-without-a-consistency-check',
    name: 'Replicated Service Configuration Drifts Without a Consistency Check',
    summary:
        'Replicas of the same production service independently hold supposedly identical settings without verification or controlled rollout.',
    source: 'ai',
    category: 'RLB',
    areas: ['tooling', 'infrastructure'],
    problem:
        'A horizontally scaled service relies on identical routing, authorization, integration or feature configuration across replicas, but operator-managed local files or settings can diverge without intentional per-instance overrides or automated convergence checks.',
    consequences:
        '- Requests to different replicas produce inconsistent behavior, partial failures or security policy bypasses depending on which node handles them.\n- The drift may survive incidents and rolling upgrades because individual instances remain locally healthy.',
    detection:
        '- Identify keys expected to be identical across replicas versus keys deliberately host-specific. Trace configuration generation, secret distribution, reconciliation, drift detection and rollout/version labels.\n- Inspect actual or test-environment values for supported key sets; check whether validated centralized configuration, orchestration or immutable deployments already enforce convergence.\n- Do not treat expected per-zone addresses, credentials or replica identities as drift. Prefer AR-015 if the root issue is independently maintained _definitions_ rather than effective replica divergence.',
    remediation:
        '- Use declarative shared desired-state configuration, rollouts with checksums/version checks and drift alerts for identical settings; isolate per-instance overrides explicitly.\n- Test changes on multiple replicas and verify consistent behavior across routing and recovery, without overcoupling genuinely independent failure domains.',
    exceptions:
        '- Replicas may intentionally vary by canary cohort, zone, rollout stage or tenant; temporary controlled differences are valid when bounded and observable.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
