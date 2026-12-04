import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/RI-TE-001.md; original ID RI-TE-001. */
const signal = {
    slug: 'integration-tests-omit-transport-and-protocol-faults',
    name: 'Integration Tests Omit Transport and Protocol Faults',
    summary:
        'External integration tests use healthy mocks or services but do not exercise credible noncompliant transport, timing or protocol behavior.',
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
        'A critical integration path is tested only against a responsive mock, idealized success/error payloads or a cooperative real dependency. No test drives the consumer through credible connection stalls, premature disconnects, malformed framing, partial responses, timeout boundaries or resource exhaustion, where the integration can hang or propagate failure.',
    consequences:
        '- The integration may pass functional QA while deadlocking threads, leaking resources or failing to recover during actual network/device faults.\n- Application-layer mocks can miss errors from the transport and client-library layers.',
    detection:
        "- Identify critical dependency boundaries and inspect whether test substitutes actually reproduce slow/no responses, dropped connections, malformed payloads and overload; check timeout/cancellation, resource-release and recovery assertions.\n- Choose failures justified by the implementation's protocol and resilience contract. Verify realistic harness faults reach the same client/transport boundary as production code.\n- Distinguish this precise boundary-fault gap from general negative test coverage (TE-017); avoid reporting both for one missing scenario.",
    remediation:
        '- Introduce controlled integration fault simulation (e.g., local proxy, dedicated mock server, test harness or chaos test) under representative load; assert latency bounds, isolation, cleanup, retry limits and recovery.\n- Keep such scenarios deterministic and isolated from production. Complement rather than replace unit, contract and happy-path tests.',
    exceptions:
        '- Some paths are noncritical or deliberately best-effort, and existing staging/system-level fault tests may already demonstrate the required behavior. Full network-fault simulation is unnecessary for every integration.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
