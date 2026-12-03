import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/couplers/middle-man.md; historical RG-CS-023 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-middle-man',
    name: 'Middle Man',
    summary:
        'A class mostly forwards calls to another object without providing useful behavior or a justified boundary.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A class retains a large surface of methods that simply call corresponding methods on a delegate. This often follows excessive **Hide Delegate** refactoring for Message Chains, or occurs when most real responsibilities are moved out of an old class but the delegating shell remains. Its existence is not wrong because it delegates; the concern is delegation with *no meaningful policy, interface stability or separation of responsibility*.',
    consequences:
        'Every added delegate operation requires another forwarding API and associated maintenance. Readers traverse extra layers to find implementations; stacks and tests acquire redundant steps, and the intended public abstraction may obscure where behavior actually lives.',
    detection:
        "1. Examine the proportion and purpose of forwarding methods rather than applying a numeric threshold. Do they transform parameters, enforce permissions, handle retries, abstract vendor types, maintain compatibility or isolate lifecycle? A nearly empty wrapper can still be crucial.\n2. Trace actual consumers and a recent change. If `CustomerService.getName()`, `getEmail()` and `getPhone()` merely expose a `Customer` object's stable API, consider whether clients are forced to edit two contracts for one change. Conversely, a service that masks a remote API, performs authorization or selects tenant context supplies real value.\n3. Establish whether clients may safely depend on the delegate. If its identity or dependency must remain hidden, **Remove Middle Man** may introduce the opposite **Message Chains** problem. Compare the root mechanism with **Lazy Class** (RG-CS-017) and raise one issue, not two for the same shell.",
    remediation:
        "Apply **Remove Middle Man** selectively: expose the supported delegate when that relationship is intentionally public, update callers to invoke it directly and remove redundant forwarding methods. If the entire shell has no remaining responsibility, assess **Inline Class** or eliminate it after verifying external consumers and DI wiring. Keep a small focused facade when it enforces a contract; for partial wrappers, remove only the forwarding paths that add no value. Verify authorization, error translation, initialization, method binding and compatibility tests before simplifying.\n\n**Replace Delegation with Inheritance** is an option only when the wrapper satisfies the delegate's full subtype contract and the forwarding layer adds no independent responsibility. If a true is-a relationship cannot be demonstrated, do not introduce inheritance to save forwarding methods: selectively **Remove Middle Man**, retain a justified facade, or redesign the boundary.",
    exceptions:
        'A **Proxy**, **Decorator**, facade, anti-corruption layer or port may be intentionally thin while protecting security, observability, transactions, upgrade boundaries or public compatibility. A forwarding class is not a smell when its *role* remains independently valuable even if its implementation currently delegates.',
    supportingPublications: [
        'refactoring-guru-smells-middle-man',
        'refactoring-guru-remove-middle-man',
        'refactoring-guru-replace-delegation-with-inheritance',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'refactoring-guru-design-patterns-decorator',
        'refactoring-guru-design-patterns-facade',
        'refactoring-guru-design-patterns-proxy',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
