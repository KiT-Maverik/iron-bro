import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-009.md. No database-managed fields. */
const signal = {
    slug: 'critical-availability-target-depends-on-unprotected-lower-availability-services',
    name: 'Critical Availability Target Depends on Unprotected Lower-Availability Services',
    summary:
        "A required capability's availability objective assumes dependencies will remain available even though no isolation or degraded mode supports that assumption.",
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A business-critical request path promises or requires higher availability than its _mandatory synchronous dependencies_ can plausibly provide, with no functional alternative when a dependency is down. Availability is treated as the uptime of local service instances instead of the end-to-end ability to complete the relevant transaction.',
    consequences:
        '- A locally healthy service becomes unavailable whenever a less-reliable mandatory dependency fails.\n- Reliability commitments and routing/monitoring assumptions may misrepresent what users can actually do.',
    detection:
        "- Compare availability metrics against the business feature actually promised to users. Infrastructure uptime, short-term load and completed-request statistics do not necessarily describe the same capability; use a documented mapping from affected technical dependencies to contractual outcomes.\n- Establish **which business feature** the stated objective measures and how success, latency, sampling windows, monitoring locations and exclusions are defined. An undifferentiated service-process uptime percentage is not proof that an individual promised transaction meets its target; require a concrete capability contract before evaluating dependency risks.\n- Establish an **explicit** business availability objective for a capability, not a hypothetical target invented by the reviewer.\n- Trace its mandatory dependencies end to end, including network, DNS, identity, storage, message brokers and third-party calls. Inspect whether a dependency outage truly blocks the promised capability.\n- Compare dependency reliability evidence, documented objectives or observed outages against the feature's target. Check cached operation, local fallback, asynchronous acceptance, graceful degradation, alternative providers and circuit-breaker behavior.\n- If dependency availability is unknown, report a verification gap or risk hypothesis rather than asserting an impossible mathematical guarantee. Do not simply multiply SLA percentages without checking correlated failures and redundancy.",
    remediation:
        '- Define availability objectives per critical user capability; identify which dependencies are actually mandatory.\n- Where the business requires greater availability, use appropriate fallbacks, redundant providers, cached data, independent processing or decoupled asynchronous workflows, with correct user-visible semantics and recovery.\n- Otherwise align expectations and operational documentation with the achievable end-to-end objective.',
    exceptions:
        '- A deliberately all-or-nothing workflow may need to refuse work while a mandatory dependency is down; accepting reduced availability may be the correct economic or consistency trade-off.\n- Dependencies with adequate fault tolerance or alternate execution paths do not automatically limit feature availability in the same way.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
