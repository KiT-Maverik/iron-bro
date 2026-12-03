import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-027.md. */
const signal = {
    slug: 'implicit-callback-receiver-contract',
    name: 'Implicit Callback Receiver Contract',
    summary:
        'A callback relies on a particular dynamic this binding without an enforceable receiver contract or stable invocation semantics.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types', 'api'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An API callback reads `this` as a required instance, DOM element or application context, but the callback declaration does not state which receiver will be supplied or the invocation path does not preserve the required binding. For example, a class passes `this.onClick` as a bare callback even though the method expects its class instance as `this`; a dispatcher later invokes the function without the instance, causing an undefined or unrelated receiver. A callback API may call with a DOM element as the receiver while advertising an ordinary function signature that fails to explain this relationship.\n\nThe smell is a **mismatch between callback receiver expectations and the actual invocation contract**, not the use of `function`, a class method or event listener in isolation. It differs from TY-019's inconsistent synchronous-versus-async completion timing and CC-048's globally mutable provider selection.",
    consequences:
        '- Runtime code reads or writes the wrong object, or throws because the expected `this` is undefined.\n- Consumers accidentally use arrow functions, detached class methods or unsupported callback forms without knowing the receiver requirements.\n- Compile-time checking fails to catch binding errors, and errors can appear only after an event fires.',
    detection:
        '1. Find callback parameters or registered handlers that refer to `this` (directly or through called methods); inspect type declarations, callbacks passed at call sites, and the actual invocation implementation.\n2. Establish the promised receiver: class instance, DOM element, framework context, or none. Trace whether callbacks run with `call`/`apply`, as a bound method, as a plain function, or under a documented framework-specific binding.\n3. Show a feasible caller whose receiver-dependent code runs with the wrong `this`, or a callback signature that permits a form which the implementation does not support. Do not assume arrow functions receive a dynamic `this`: they capture lexical `this`.\n4. Check for a typed `this: Receiver` pseudo-parameter where dynamic binding is intended, `this: void` when forbidden, instance binding, arrow-property handlers or explicit context parameters. Do not raise a finding when these establish the actual contract and all supported call sites comply.',
    remediation:
        "Prefer a callback API with explicit parameters rather than hidden dynamic receiver semantics when feasible. If the API intentionally supplies `this`, document it with a TypeScript callback signature such as `(this: HTMLElement, event: KeyboardEvent) => void`, and invoke it with `listener.call(element, event)` or another verified binding mechanism. For methods passed as callbacks, bind them in construction, use an arrow-property method where appropriate, or adapt the callback with a closure. Test invocation after registration and ensure the receiver's runtime identity matches the contract.",
    exceptions:
        'DOM and other established callback APIs legitimately use dynamic receivers; accurate `this` annotations and correct dispatch are sufficient. Closures, stateless callbacks and methods that never use `this` may be safely detached. Explicit `this: void` and ordinary arrow callbacks should not be flagged for lacking a receiver that the API does not require.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
