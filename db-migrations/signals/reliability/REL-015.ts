import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-015.md. No database-managed fields. */
const signal = {
    slug: 'load-distribution-ignores-unhealthy-backends',
    name: 'Load Distribution Ignores Unhealthy Backends',
    summary:
        'Traffic routing continues selecting failed backend instances despite a requirement for automatic failover to healthy capacity.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A deployment relies on static round-robin resolution or routing without effective upstream health awareness or downstream client failover for an availability-critical request path. Failed instances remain eligible for new requests, or sticky clients remain pinned without recovery.',
    consequences:
        '- A single failed instance continues causing user-visible failures even while other instances could handle the same work.\n- Recovery depends on slow DNS TTLs, manual traffic changes or clients restarting rather than health-aware routing.',
    detection:
        '- Inspect DNS policies, proxies, service discovery, load-balancer target health policies and client retry/failover semantics. Simulate a backend failing and examine whether new requests still reach it beyond the accepted detection interval.\n- Check the required recovery objective and actual routing mechanism; managed DNS with health-aware policies or client-side discovery can provide correct behavior without layer-7 proxying.\n- Distinguish this from REL-003: a _probe returning success incorrectly_ is a different root cause from **routing lacking effective failure-aware target removal**. Report the most specific demonstrated cause.',
    remediation:
        '- Use active/passive health-aware routing, provider-native health checks, client-side failover or comparable supported mechanisms, with appropriate detection and hysteresis.\n- Verify target removal, reconnection and recovery under controlled failure without accidentally shedding all healthy traffic.',
    exceptions:
        '- DNS-only distribution may be acceptable for static/best-effort workloads, very short-lived clients or environments with an independently validated failover mechanism.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
