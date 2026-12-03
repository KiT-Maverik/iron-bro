import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-029.md; no database-generated identities. */
const signal = {
    slug: 'declarative-resource-reconciliation-state-misreported',
    name: 'Declarative Resource Reconciliation State Misreported',
    summary:
        'An API claims desired state has converged while asynchronous actual state is still pending or contradicts the declared target.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A declarative management API returns desired configuration as if it were currently applied, or reports reconciliation complete while a worker is still provisioning, failing or retrying. Automated controllers cannot distinguish accepted intent from observed effect.',
    consequences:
        '- Controllers may stop retrying or prematurely trigger dependent work on resources not yet ready.\n- Users see a false success state, hiding configuration drift and stalled convergence.',
    detection:
        '- Identify declarative desired-state and observed-state representations, the reconciliation loop and its readiness/condition fields.\n- Inject controlled provisioning delay and failure after a successful update request; query the resource while work is pending and verify that the actual state and convergence status are truthful.\n- Compare with API-013: that signal addresses initial async operation completion semantics; this one requires a published desired/observed-state reconciliation model.',
    remediation:
        '- Expose actual current state and a truthful in-progress/failed condition, and update those fields coherently with the reconciliation process.\n- Preserve eventual-consistency semantics in documentation; include tests for delayed, stalled and failed convergence.',
    exceptions:
        '- Synchronous strongly consistent APIs or explicitly write-only intent submission endpoints do not need a reconciliation state field.',
    supportingPublications: ['google-aip-128'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
