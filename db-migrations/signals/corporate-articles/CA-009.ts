import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-009.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-production-services-used-in-unit-tests',
    name: 'Production Services Used in Unit Tests',
    summary:
        'Routine unit-test runs can call live, metered or state-changing production services instead of isolated fakes.',
    source: 'ai',
    category: 'TST',
    areas: ['tests'],
    problem:
        'A unit test or its fixture invokes real inference, payment, messaging or other live endpoints by default. Agent-driven repeated runs can incur cost, leak test data or cause real-world side effects.',
    consequences:
        '- Test runs are nondeterministic, slow and expensive.\n- Repeated automated execution may hit quotas or mutate production resources.',
    detection:
        '- Follow the default unit-test invocation through fixtures, service constructors, API client creation and environment-variable fallbacks. Locate any path that can contact a live external service without a deliberate integration-test opt-in.\n- Execute the unit suite with outbound network access denied or with request instrumentation; verify whether calls reach production hosts, billable providers or stateful endpoints. Check that test data and real credentials are not transmitted.\n- Establish actual risk and scope before reporting. An explicitly named and isolated integration suite using dedicated sandbox accounts is not an unsafe unit-test dependency.',
    remediation:
        '- Inject in-memory fakes or deterministic recorded clients for ordinary unit tests; make unexpected external access fail explicitly instead of silently using ambient credentials.\n- Isolate opt-in live integration tests using test-mode endpoints, least-privilege credentials, controlled fixtures, quotas and cleanup. Verify the default unit command passes with networking disabled.\n- Prefer asserting behavior at the service boundary over mocking every implementation call; retain separate integration coverage for the real provider contract.',
    exceptions: '- Controlled live tests are valid with explicit opt-in, safe environments, ownership and cost limits.',
    supportingPublications: [
        'article-youtube-watch-6tjfjhpjvh0',
        'article-aietalks-talks-i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
