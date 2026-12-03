import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-003.md, not a verified production incident. */
const signal = {
    slug: 'security-security-relevant-feature-toggle-states-lack-effective-release-verification',
    name: 'Security-Relevant Feature Toggle States Lack Effective Release Verification',
    summary:
        'Feature flags can expose unfinished or protected behavior when their production configuration and consequential interactions are not verified.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['ci-cd', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A build/runtime feature flag controls the availability of an unfinished endpoint, security-sensitive behavior or policy-dependent feature, while the production-effective state and interactions with other flags lack meaningful pre-release verification. Normal tests run under a different configuration, allowing a changed flag value to expose an incomplete API path. The book illustrates a deployment configuration merge accidentally enabling an unfinished public API before its authorization rules existed. Feature visibility is never a replacement for server-side authorization.',
    consequences:
        '- Confidential or privileged behavior can become reachable before its security requirements are implemented.\n- Flag interactions expose combinations absent from happy-path tests.\n- Unauthorized or unaudited runtime flag changes make incidents difficult to reconstruct.',
    detection:
        '1. Identify flags controlling protected operations and inspect their behavior, dependencies, intended deployment states, expiration and owners.\n2. Trace effective production values from code defaults through configuration overlays and runtime providers. Determine whether release checks verify actual exposure under those values rather than a locally assumed flag state.\n3. Trace combinations of flags affecting shared access paths and domain invariants. Test consequential reachable combinations or demonstrate equivalent constraints that exclude unsafe ones. Exhaustively checking an infeasible Cartesian product is not an unconditional requirement.\n4. Check whether production flag changes have sufficient authorization and auditability; identify who can change a critical flag and how the active value and change history are determined.\n5. Confirm an actionable release/configuration assurance gap involving meaningful risk. A harmless cosmetic flag without sensitive effects does not qualify.',
    remediation:
        'Use restrictive production defaults for unfinished behavior; gate releases on tests of effective security-relevant flags and realistic interactions. Keep authorization and state invariants independent of a rollout toggle. Reduce flag lifetime and incompatible combinations; restrict and audit privileged flag changes. Risk-based combinatorial tests may be adequate when justified by the dependency graph.',
    exceptions:
        'A complete and independently authorized feature may safely use a gradual rollout flag. A flag provider may already enforce tested policies, permissions and audit history. Not every noncritical toggle needs exhaustive state-matrix checks.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
