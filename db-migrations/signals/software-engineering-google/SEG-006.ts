import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-006.md (original ID SEG-006). */
const signal = {
    slug: 'test-fake-diverges-from-production-contract',
    name: 'Test Fake Diverges from Production Contract',
    summary:
        'A reusable test fake accepts, rejects, returns or persists behavior differently from the production implementation it claims to replace.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A substitute implementation used by tests models materially different observable behavior from its real production counterpart. A fake may implement the same interface yet silently accept invalid writes, return different errors, ignore ordering or transaction rules, or apply incompatible state changes. Code built against that fake can pass tests despite violating an actual consumer/dependency contract.',
    consequences:
        "- Tests validate a fictional API contract and miss failures when production dependencies are used.\n- As the production implementation evolves, independently maintained fake behavior drifts without detection and propagates invalid assumptions to additional tests.\n- A fake's oversimplified behavior may conceal error handling, lifecycle, persistence or concurrency defects.",
    detection:
        "1. Locate a shared fake, in-memory adapter or substitute service and its claimed production interface. Determine which behavior its dependent tests rely upon.\n2. Compare actual inputs, outputs, errors and state transitions with the real component's published contract and, where feasible, integration/contract tests. Check edge cases relevant to the consumer: duplicate keys, absent records, timeouts, transaction boundaries or lifecycle conditions.\n3. Confirm a **specific material mismatch** that would change whether a relevant consumer passes, fails or enters a state. Mere differences in implementation, storage medium or performance do not establish a defect.\n4. Inspect whether a common conformance suite or contract-test pair runs against both implementations. If the real provider cannot be executed, record the evidence gap and avoid declaring exact parity unproven.\n\n**Deduplication:** TE-012 concerns _excessive substitution_ as a testing strategy, even when mocks are internally consistent; TE-021 concerns unrepresentative test _inputs_. TE-024 concerns real component composition and wiring. Prefer this signal when the principal cause is an identified fake/real behavioral mismatch; do not report multiple findings for the same resulting green-but-wrong test.",
    remediation:
        'Define the consumer-visible contract at the dependency boundary. Correct the fake to implement the relevant semantics, and where practical run shared conformance scenarios against fake and real implementations. Add a targeted real-component integration test for consequential behavior that cannot be faithfully modeled. Prefer the real implementation when it is fast, reliable and isolated enough, without forbidding fakes for costly or unavailable services.',
    exceptions:
        'A fake need not reproduce internal algorithms, storage implementation or operational characteristics irrelevant to the contract under test. It can deliberately simplify infrastructure while maintaining applicable observable semantics. Explicitly documented, narrow stubs that only supply controlled responses may not claim full implementation parity; assess whether their test nevertheless depends on a false assumption.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
