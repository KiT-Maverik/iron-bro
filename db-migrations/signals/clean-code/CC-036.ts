import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-036.md; database identity is allocated on import. */
const signal = {
    slug: 'cross-cutting-policy-applied-inconsistently-across-entry-points',
    name: 'Cross-Cutting Policy Applied Inconsistently Across Entry Points',
    summary:
        'A shared transactional, security, audit or persistence rule is repeated across independently maintained entry points, allowing inconsistent enforcement.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An application-level rule that should apply consistently across a defined set of operations—such as a transaction boundary, audit event, security check, retry policy or persistence convention—is implemented as separate ad hoc fragments across many handlers or modules. Some eligible paths omit it, implement a subtly different variant or apply it at the wrong lifecycle point. The issue is **inconsistent enforcement of one actually shared policy**, not the fact that several files mention logging, transactions or authorization.',
    consequences:
        '- Similar operations can diverge in rollback, auditing, access enforcement or failure recovery.\n- New entry points may bypass a required rule because adding an operation does not automatically include the policy.\n- Fixing the rule requires coordinated changes and repeated reviews across many owners, with a risk of omission.',
    detection:
        '**Interception coverage check (van Deursen & Seemann, Ch. 11):** A dynamic proxy applies an aspect at eligible interface/virtual method boundaries; private, nonvirtual or internal self-invocations may bypass the proxy. Compile-time weaving may cover a different set of operations but creates separate DI/testability trade-offs. Verify actual advice application on every operation in the required policy set, including alternative entry points and exception paths. A registered interceptor does not prove every call is guarded; likewise, do not demand a proxy when a plain typed decorator or existing middleware already enforces the contract.\n\n**Composition and ordering check (van Deursen & Seemann, Chs. 9–10):** Trace the _actual wrapper/middleware order_ for required policy. In the source, security is outermost, the business transaction wraps audit plus the command, and an audit should join the intended transaction if its durability belongs to the same atomic operation. Applying a transaction independently at each repository method can split one business invariant; putting authorization only on some inner persistence calls can miss entire use cases. Verify effects on success, denial, exceptions and retries rather than treating the presence of a decorator registration as proof of coverage. In generic handler registration, check that newly added commands receive the same required aspects.\n\nFirst identify the exact rule and its intended scope from requirements, architecture docs, tests or existing enforcement. Enumerate eligible entry points, including internal jobs, background consumers and alternative APIs, and trace the relevant middleware, decorators, transaction boundaries, interceptors or inline code through each path. Show at least one missing, inconsistent or change-prone application of the same requirement. **Confirm** a policy defect or credible drift in independently maintained implementations; repeated but independent domain decisions do not count. Distinguish from **SE-001/SE-014** (specific missing authorization), **RG-CS-014** (general duplicated code) and **CC-029** (a failed operation does not preserve its state invariant). Do not double-report one missing authorization check as both problems without separate evidence.',
    remediation:
        'Define one authoritative policy and its inclusion rule. Apply it through a proportionate boundary mechanism already supported by the stack—route/method middleware, transaction scopes, reusable decorators, explicit domain/application services or tightly scoped aspect-like tools. Make non-covered operations visible rather than silently falling back. Add tests that exercise at least one normal path and one alternative entry point, including enforcement on failures. Evaluate observability, exception handling and execution order when extracting common code.',
    exceptions:
        'Different endpoints legitimately require different permissions, isolation levels, retries or audit semantics. A small stable application may be clearer with explicit checks in each relevant function; do not introduce aspect-oriented frameworks or global interceptors solely for stylistic uniformity. Preserve critical security checks at trusted boundaries even when a central policy mechanism exists.',
    supportingPublications: ['clean-code-1e', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
