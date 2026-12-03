import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/RI-TE-002.md; original ID RI-TE-002. */
const signal = {
    slug: 'load-tests-omit-non-cooperative-production-request-patterns',
    name: 'Load Tests Omit Non-Cooperative Production Request Patterns',
    summary:
        'Performance tests model compliant browsing but omit credible cookie-less, repeated, invalid or automated traffic that changes resource usage.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Load scripts use valid links, successful responses, persistent cookies and a narrow user journey distribution. Real public traffic also includes crawlers, bots, outdated links, repeated reloads, missing/invalid cookies and atypical expensive operations. A system may pass the scripted session or concurrency target while the mixed workload exhausts session memory, connection pools or other shared resources.',
    consequences:
        "- Production launch fails at traffic levels far below the tested 'concurrent-user' count despite a successful load test.\n- Capacity calculations based on virtual-user/session counts mask the actual transaction mix, request rate, lifetime and resource amplification.",
    detection:
        '- Inspect load-test scripts, load generators and representative telemetry for traffic mix, think times, conversion rates, error/404 paths, session-cookie behavior and repeated requests.\n- Verify whether controlled tests exercise relevant noncompliant traffic alongside normal traffic, and assert not only mean response time but overload recovery, session/resource growth and tail latency.\n- Do not demand arbitrary hostile load on every system; confirm that the entry point is publicly reachable or the abnormal traffic is credible given clients and requirements. This differs from RI-TE-001, which focuses on transport/protocol fault injection, and TE-021, which addresses fixture contract completeness.',
    remediation:
        '- Add a proportionate noise/adversarial workload profile drawn from logs, threat models or documented client populations; combine browser-like users with realistic bad URLs, missing cookies, crawler patterns and bursts.\n- Measure endpoint rates, transaction mix, session creation/retention, queue and pool behavior; test graceful degradation and recovery with realistic safe bounds.',
    exceptions:
        '- Narrow trusted batch/service consumers may never encounter browsers or bots. Synthetic worst-case floods should not be mistaken for expected business capacity targets.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
