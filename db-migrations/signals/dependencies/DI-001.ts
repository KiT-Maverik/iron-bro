import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-001.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-runtime-service-location-hides-required-dependencies',
    name: 'Runtime Service Location Hides Required Dependencies',
    summary:
        'A component looks up its required collaborators from a generic service registry during normal execution, hiding its construction contract and exposing callers to registration-order or runtime-resolution failures.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An ordinary application component retrieves mandatory services by type or string key from an unrestricted container, registry, locator or framework service provider while executing its domain or request behavior. The component's public constructor or function signature therefore does not disclose the collaborators necessary for it to work. Successful execution depends on registrations and resolution state established elsewhere, rather than an explicit contract the caller can satisfy.\n\nThe issue is **service location by a consumer**, not a DI container or registry existing in the repository. A service provider used by an application entry point, framework-owned factory or composition root to build an object graph is not inherently a service locator anti-pattern.",
    consequences:
        '- Consumers can instantiate a type successfully only to discover missing or incompatible registrations when a particular execution path runs.\n- New hidden dependencies introduce runtime breaking changes without visible constructor/API changes.\n- Tests must initialize/reset global registries or reproduce container configuration; test order and scoped-lifetime mistakes may become relevant.\n- Components depend on service-provider APIs, making their real reuse and substitution requirements less discoverable.',
    detection:
        "**Container-as-locator check (van Deursen & Seemann, Chs. 12 and 15):** A generic `Resolve(Type)` or `GetRequiredService(Type)` API is not by itself misuse. Trace whether the calling class is a **framework activator or composition-side adapter**, which legitimately needs to resolve dynamically selected root types, or a business service whose concrete dependencies should be in its own contract. Chapter 15's `CompositeEventHandler<T>` uses `IServiceProvider` and `ActivatorUtilities` to compensate for the container's generic composite limitations; the authors explicitly locate that adapter in the Composition Root. Do not flag such infrastructure-only adapters as domain-side Service Locator usage. When a domain consumer directly imports this provider or mirrors the workaround, verify the actual concealed dependency or lifecycle risk.\n\n1. Find `getService`, `resolve`, `getRequiredService`, container/registry lookups, static locator calls or opaque token-based requests. Include indirect helpers that simply forward to a global provider.\n2. Trace each lookup's **call site and ownership**: is it in an application's startup composition path or inside a domain/use-case/controller method after the component has already been created?\n3. For consumer-side lookups, identify the actually required service, its required scope, its registration source and the consumer's visible dependencies. Demonstrate a concrete hidden precondition, missed registration, unexpected service lifetime, or inability to instantiate/test the consumer independently.\n4. Check whether a narrow runtime lookup is intentionally required for a plugin, user-selected factory, optional capability, per-request scope, or genuinely dynamic set of types. Confirm that the lookup's variability and failure behavior are explicit and validated.\n5. Avoid duplicate reports: **CC-035** concerns a component deciding _which concrete infrastructure implementation to construct or select_ as business logic runs; this signal specifically concerns **undeclared requirements obtained from an open-ended resolver**. Use the narrower evidenced cause when both appear together.",
    remediation:
        'Declare fixed mandatory dependencies through constructor parameters, an owned factory contract, or explicit function parameters as appropriate for the language and lifecycle. Limit container resolution to an intentional application composition boundary and pass correctly scoped collaborators into consumers. For dynamic plug-in or optional-service resolution, expose a typed, bounded factory/capability contract and specify missing-service behavior. Add construction and scope tests for the supported entry points; do not require an additional DI framework where manual composition suffices.',
    exceptions:
        'Composition roots, startup code, container bootstrap modules, framework-controlled activation and well-scoped plugin/service-discovery infrastructure legitimately resolve services. An explicitly modeled factory used to select or create an object **as part of the business contract** is not equivalent to an unrestricted service locator. Static access to a deterministic stable utility is not automatically a DI violation. Report only when a dependency contract is materially hidden or a supported usage path is exposed to unjustified resolver coupling.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
