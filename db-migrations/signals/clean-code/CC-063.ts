import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-063.md; database identity is allocated on import. */
const signal = {
    slug: 'incomplete-feature-is-reachable-in-a-production-release',
    name: 'Incomplete Feature Is Reachable in a Production Release',
    summary:
        'Code for an unfinished feature is merged or deployed with a reachable execution path that bypasses its intended release gate, exposing unsupported behavior to real users.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['ci-cd', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A partially implemented, intentionally unreleased feature is included in a production artifact but can still be invoked through a supported or externally reachable entry point. A nominal feature toggle may be absent, default on, incorrectly scoped, bypassed by background tasks or direct API calls, or inconsistently applied across deployments. The promised release boundary—**not executing incomplete behavior for the affected audience**—is therefore ineffective.\n\nChapter 31 describes trunk integration with unfinished features hidden behind **toggles or another effective release mechanism** when production releases continue before the feature is ready. It also explicitly allows an isolated feature branch, and notes that toggles are unnecessary if the feature is completed before the next release. The issue is the **proven reachable unfinished path**, not short-lived branches, toggles or unfinished code in a Draft PR in isolation. **Source-fidelity note:** Chapter 31 recommends guarding unfinished features but does not describe a case study of an accidentally exposed incomplete feature. Checking direct backend calls and worker/event entry points is an **Iron Bro engineering inference** about how to confirm that the intended gate really works, not a claim that the author demonstrates a particular API bypass.',
    consequences:
        '- Users, scheduled workers or external API clients may encounter incomplete state transitions, missing validation, wrong results or data corruption.\n- Partially implemented feature code may emit events or persist data before its intended compatibility or migration requirements are satisfied.\n- Passing tests for the existing product can create false deployment confidence when they never exercise the release gate or its alternate entry paths.',
    detection:
        "Identify a feature explicitly marked unfinished or not yet approved for the release, and determine which revision and runtime configurations are actually deployable. Trace every meaningful execution path—web navigation, direct HTTP/RPC endpoints, job queues, event handlers, scheduled tasks, CLI actions and rollout configuration—from caller to the unfinished behavior. Confirm a reachable sequence under a supported production setting where the feature's release policy says it must remain inaccessible. Verify default and missing flag values, server-side enforcement, tenant/cohort targeting, background workers, stale caches and mixed-version deployments.\n\nA hidden UI button **does not necessarily disable its backend endpoint**. Conversely, a feature that is intentionally released in limited beta, restricted to test tenants, behind a properly validated server gate, or wholly absent from the production artifact is not a finding. Compare **CC-058**: that signal concerns **reuse of an old flag value that unintentionally reactivates retired legacy code**, not direct exposure of a new unfinished feature. Compare **AR-019** for obsolete migration routes and **TE-018** when someone disables the tests that would have prevented exposure. Report one root cause per observed reachability failure.",
    remediation:
        "If incremental mainline integration is desired, enforce a suitable release gate at every relevant production execution boundary—not just in a cosmetic UI affordance. Use an explicit feature state, controlled factory/composition selection, versioned capability or authorization-aware server guard according to the system's contract. Ensure the safe default is disabled for unreleased cohorts, and test direct requests, async workers, event replay, rollouts and rollback with both gate states. Remove the gate and obsolete branches when the feature is completed and safe to activate.\n\nAlternatively, keep an independently changeable feature on an isolated branch until it is complete when that separation is practical and less risky. Preserve required integration and regression checks before merging. Do not add complex feature-flag infrastructure merely to support a feature that will be completed before the next production release.",
    exceptions:
        'Draft/local code and development-only environments need not prohibit unfinished paths from being invoked by developers. A documented beta, staged rollout or deliberately incomplete but safely scoped capability may be intentional. An isolated large rewrite may justify a longer-lived branch when its interface is stable and integration risk remains managed. A mainline branch can contain incomplete implementations safely if no affected production consumer can execute them. No signal is warranted without evidence of an intended unreleased behavior, a deployed execution path and a credible violated release gate.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
