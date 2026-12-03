import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-058.md; database identity is allocated on import. */
const signal = {
    slug: 'repurposed-feature-flag-can-reactivate-retired-behavior',
    name: 'Repurposed Feature Flag Can Reactivate Retired Behavior',
    summary:
        'An existing gate or status flag is reused for a new purpose while an older executable path still interprets that same value as permission to run retired behavior.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A state bit, feature flag, configuration key, or protocol field is assigned a new meaning while an old code path—possibly present in an earlier deployed version—still uses the old meaning. When that flag is set, the dormant legacy behavior can become reachable again. In the second edition's Knight Capital discussion, a retired trading algorithm remained behind a flag later repurposed during a partially updated deployment. This is a **specific compatibility and reachability risk**, not a blanket claim that feature flags are harmful.",
    consequences:
        '- Retired business logic runs unexpectedly when a value is reused by a new feature.\n- Mixed-version deployments interpret shared state inconsistently, potentially causing invalid actions or data corruption.\n- Rollback, canary releases or delayed workers expose code paths absent from current-version tests.',
    detection:
        "When a flag, enum value, configuration key or persisted protocol field is repurposed, trace all writers and readers in the current artifact **and** relevant still-supported deployed, rollback and replay versions. Identify retired behavior still reachable through the old interpretation and demonstrate a feasible sequence where the new writer activates it. Check the exact version skew, migration state, rollout and input source; a mere renamed key or dead legacy function does not qualify.\n\nChapter 28's Knight Capital case involved both a still-executable retired trading path and an uneven rollout. Those conditions explain _that incident_, but a mixed-version fleet is **not a universal prerequisite**: a repurposed control in one running version can also trigger its retained legacy path. Report when the old interpretation is genuinely executable, whether within one version or across mixed versions. If neither path can be reached, do not report.\n\nDifferentiate **AR-012** (dead code), **AR-019** (incomplete migration cleanup), **CC-018** (unspoken call-order dependency) and **CC-063** (unfinished new feature escaping its intended release gate). Report the evidenced repurposed-control root cause, not a generic objection to feature flags.",
    remediation:
        'Remove retired executable paths when safe, or permanently reserve old flag values and introduce a versioned/semantically distinct control. For mixed fleets, design a compatible transition and validate rollout, rollback and message replay with both old and new versions. In high-consequence systems, test that retired behavior is unreachable under every supported flag combination and fail closed on unknown values.',
    exceptions:
        'Feature flags and versioned controls are legitimate release mechanisms when semantics and lifetime are explicit. Reusing a private local name or historical identifier is harmless once no supported reader can execute an old interpretation, including via persisted messages, rollback or a still-running old version. A current-version flag rename without retained legacy behavior is not a finding. Do not demand compatibility with unsupported historical versions, or refactor correctly gated features solely because their implementation uses toggles.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
