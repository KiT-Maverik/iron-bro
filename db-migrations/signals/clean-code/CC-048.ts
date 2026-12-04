import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-048.md; database identity is allocated on import. */
const signal = {
    slug: 'unscoped-mutable-global-provider-selection',
    name: 'Unscoped Mutable Global Provider Selection',
    summary:
        'A writable process-wide provider or factory can be replaced by unrelated code, making consumers depend on invisible execution order or cross-request state.',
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
        'An application exposes a process-wide, writable reference to a provider, factory, configuration object or strategy and allows otherwise unrelated code to replace or mutate it while consumers continue using that shared reference. A later call can therefore use a different provider solely because another test, request, plugin or initialization path changed global state. In Appendix B, `DayDateFactory` exposes `setInstance(...)` for one static `factory`, while `makeDate(...)` reads that reference (Listing B-14, p. 403). The original `SerialDate` also exposes a mutable `DateFormatSymbols` object via a `public static final` reference (Listing B-1, p. 350): a final _reference_ does not make its contents immutable.\n\nThese examples are **source-code evidence for an Iron Bro investigation**, not a claim that the book explicitly condemns these designs. The defect requires a realistic cross-consumer or lifecycle risk, not the existence of a singleton or factory.',
    consequences:
        '- Tests can influence one another when one changes a provider and does not restore it, making test order or parallel execution affect results.\n- A request or plugin may change behavior for unrelated callers without any local parameter, type or ownership clue.\n- Reconfiguration while work is in progress can mix incompatible implementations, violate invariants or produce difficult-to-reproduce failures.',
    detection:
        "**Woven-aspect ambient-state variant (van Deursen & Seemann, Ch. 11):** When compile-time AOP attributes cannot receive a runtime-constructed collaborator through ordinary constructor injection, a public static `Breaker`/logger property is sometimes used as a workaround. Trace whether aspect execution before startup configuration yields null/missing policy; whether tests leak the global provider to the next case; and whether a scoped dependency is held by the static field indefinitely. This should be reported as unsafe global provider ownership only with an evidenced lifecycle/isolation risk. Do not flag the mere use of compile-time weaving or a stateless attribute.\n\n**Ambient-context check (van Deursen & Seemann, Ch. 5):** Search for static `Current` or `Instance` accessors wrapping a replaceable time provider, logger or other volatile service. Determine whether a test/request/plugin can change the process-wide value and inadvertently affect unrelated consumers, or whether successful use requires registration before first access. The book's _Ambient Context_ is broader than mutable state alone: where the only concern is an undeclared dependency fetched by an open-ended locator, use **DI-001**; where unscoped replacement of a shared provider is the causal risk, use **CC-048**. Do not flag a safely immutable, startup-initialized logger solely because it is static.\nFind writable module-level/static references, public `setInstance`/`configure` methods, process-wide registries or mutable objects exposed through globally reachable constants. Identify all legitimate writers, when writes occur, the scope in which each new value is supposed to apply, and consumers that read the state. Trace a concrete sequence in which a later write affects a different caller, test, tenant or request, and check whether initialization is explicitly frozen before use or state is correctly isolated. Confirm a plausible outcome such as test-order dependence, unexpected output, or an unsafe reconfiguration; do not diagnose merely because a static accessor exists.\n\nDistinguish from **CC-035** (a business operation constructs or selects its dependency inside the operation), **CC-016** (an actual unprotected concurrent state transition), **CC-018** (a general unsafe call-order contract) and **TE-020** (tests leak shared state). Prefer one primary signal for one evidenced root cause.",
    remediation:
        'Make provider selection explicit at a stable composition root and supply the chosen provider to appropriately scoped consumers. Where an application truly needs one global provider, initialize it once before work begins, prevent subsequent mutation, and fail clearly on conflicting attempts to reconfigure. If runtime replacement is a real requirement, use request-/tenant-scoped resolution, an explicit context, a safely versioned provider snapshot or another clearly owned mechanism. Keep mutable configuration private or expose immutable snapshots. Test startup order, isolation and permitted reconfiguration transitions without introducing a dependency injection framework unnecessarily.',
    exceptions:
        'A globally shared immutable provider initialized once at startup is often a simple, appropriate solution. Some plugin systems intentionally support controlled global registration or hot swapping; those are valid when scope, thread safety, compatibility and lifecycle effects are explicit and tested. A scoped test override that restores its state and cannot overlap other tests is not automatically unsafe. Do not demand instance-scoped injection for constants, pure stateless utilities or a genuinely fixed environment-level service.',
    supportingPublications: ['clean-code-1e', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
