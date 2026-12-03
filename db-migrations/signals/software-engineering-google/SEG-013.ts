import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-013.md (original ID SEG-013). */
const signal = {
    slug: 'high-impact-deployment-lacks-bounded-rollout-or-recovery-controls',
    name: 'High-Impact Deployment Lacks Bounded Rollout or Recovery Controls',
    summary:
        'A consequential feature or deployment reaches a broad production population without proportionate exposure limits, health checks or recovery mechanisms.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An automated release or feature activation with material user-facing or operational blast radius is configured for immediate broad exposure, but lacks an adequate means to observe early failures and stop, reverse or contain the change. A feature flag may switch on for every user at once, a deployment may replace every replica before health is established, or a data migration may eliminate a safe recovery path. The problem is disproportionate _exposure and recoverability_, not a requirement that every release use a feature-flag service.',
    consequences:
        '- A defect or incompatible configuration can affect all served traffic before it is detected or contained.\n- Recovery requires a new code deployment, manual repair or data restoration while the faulty state continues to propagate.\n- The team cannot distinguish impact caused by a new release from unrelated baseline failures quickly enough to limit harm.',
    detection:
        '1. Locate a consequential release, feature-activation or infrastructure rollout definition and its expected blast radius, reversibility and service availability requirements.\n2. Trace release stages, traffic weights, canary/progressive parameters, replica replacement policy, feature flags, deployment health probes, stop conditions, alerts and rollback or roll-forward commands.\n3. Establish a credible failure mode and verify that the chosen deployment exposes a materially excessive population _without_ a reliable detection or containment mechanism. Inspect whether managed-platform deployment strategies or circuit breakers already supply protection.\n4. For schema/data changes, assess whether rollback is technically safe; a rehearsed forward-repair plan may be more appropriate than restoring an incompatible old binary. Do not report from the absence of a flag name or a particular rollout percentage alone.\n\n**Overlap:** AR-025 addresses version incompatibility between coexisting runtime components; SEG-012 addresses validation of the precise deployed candidate. Prefer the most specific proven root cause when both symptoms arise in the same release.',
    remediation:
        'Choose risk-proportionate progressive rollout, health-based deployment gates, bounded feature activation, traffic splitting or fast reversal mechanisms. Define actionable health and error-budget indicators, preserve the capability to stop propagation, and test a realistic recovery path. Where rollback is unsafe, document and validate a controlled forward-fix or compensating recovery. Keep rollout machinery simpler for low-impact or easily reversible changes.',
    exceptions:
        "Small internal tools, offline processing with disposable outputs, very low-risk changes and services with low user impact may justify direct rollout. Some security patches require rapid broad deployment. An established managed platform may already provide safety controls without repository-local scripts. The book describes Google's practices, not a universal requirement for feature flags or staged percentages.",
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
