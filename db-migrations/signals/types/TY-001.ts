import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-001.md; original historical ID TY-001. */
const signal = {
    slug: 'unjustified-type-assertions',
    name: 'Unjustified Type Assertions',
    summary: 'Type assertions conceal contract problems instead of expressing accurate types.',
    source: 'human',
    category: SignalCategoryCode.CRS,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A TypeScript assertion (`as T`, angle-bracket cast or non-null `!`) overrides the type checker's uncertainty without establishing that the runtime value satisfies the stronger claim. The asserted contract may be wrong because of incomplete narrowing, inaccurate declarations, unchecked external data or a value with legitimate additional states. The presence of an assertion is a **lead to inspect**, not a defect by itself.",
    consequences:
        '- An incorrect assumption can compile successfully and fail at runtime when a missing property, unexpected variant or nullish value is used.\n- The assertion can conceal a broken interface between producer and consumer, allowing drift as either changes.\n- Repeated casts obscure where the real validation or domain guarantee is supposed to live.',
    detection:
        'Find consequential `as` casts, double assertions through `unknown` and non-null assertions, then trace the actual value from creation or input boundary to the use. Determine what invariant the target type claims and whether it follows from checked construction, control-flow narrowing, runtime validation, a trusted declaration or a documented external guarantee. Test plausible counterexamples such as absent optional fields, unrecognized discriminants or malformed external payloads. **Confirm** a reachable mismatch that the assertion masks, or an unsupported contract on a safety-critical path; syntactic presence alone is insufficient. Distinguish a static-type/runtime-schema duplication (**TY-004**) and a convention-only invariant (**CC-017**) from this narrower unsafe assertion.\n\nFor freshly constructed object literals, compare `const person: Person = value` or a contextually annotated function return against `value as Person`. A cast can hide missing required fields or bypass excess-property checking that an annotation would surface. Require evidence that the asserted value really satisfies the contract; do not demand an annotation solely because a legitimate interop cast is present.\n\n**Incremental construction and narrowing (Effective TypeScript, Items 21–22):** inspect objects declared via `{} as RequiredShape` and subsequently populated by assignments. Check all paths—including early returns, throws and conditional branches—for required fields before consumers access them. A complete literal or typed object spread often establishes the intended shape without lying to the compiler; a genuinely phased builder should model its draft stage separately. For unions, trace real discriminants and runtime guards instead of replacing missing control-flow narrowing with assertions. Do not flag a purposeful, validated construction boundary or a legitimate type guard.\n\n**Unsafe boundary encapsulation (Effective TypeScript, Item 45):** a hard-to-express dynamic access or third-party declaration limitation may justify a small, well-tested helper with a truthful **typed signature**, an explicitly justified narrow assertion inside it, and no leaked `any` to callers. Compare a local `(b as any)[k]` performed only after `k in b` with changing the entire `b` parameter to `any`; the latter also admits unrelated invalid inputs such as `null`. An isolated assertion is not proof of runtime validity: when the helper reads untrusted HTTP/JSON, its postconditions still require actual validation or a separately established trusted protocol guarantee (TY-013). Do not recommend hiding a nonvalidated promise cast inside a typed function merely to make callers compile.\n\n**DOM/event subtype assertions (Effective TypeScript, Item 75):** `getElementById` can return `null`; `Event.currentTarget` has `EventTarget | null` and a generic `Event` does not promise `clientX` or `clientY`. If code casts any of these to a concrete element or `MouseEvent`, trace the actual DOM query, handler registration and event source and test whether the claimed subtype or presence is guaranteed. Use contextual event inference, `instanceof` and appropriate checks rather than assuming an `as HTMLDivElement` creates the element. Do not flag a type assertion when a supported DOM lifecycle genuinely guarantees the invariant.',
    remediation:
        'Represent the actual states in accurate types and narrow them using discriminants, guards or exhaustive branches. Prefer an annotation or contextually typed return for newly created values when a cast would sidestep useful checks; `satisfies` may be appropriate when retaining precise inference matters. At untrusted boundaries parse or validate the runtime value before asserting a stronger type; use safe constructors or encapsulation where the invariant originates internally. `satisfies` can check a static expression but does not validate untrusted runtime input. Remove an assertion only after the replacement preserves required behavior and compatibility, with tests for invalid and valid cases.',
    exceptions:
        'Interop with inaccurate third-party declarations, inaccessible runtime internals and narrow compiler inference gaps can justify a documented assertion when its precondition is independently established. `as const` for literal inference is not an unsafe cast of unknown input. A non-null assertion can be justified by a verified lifecycle or control-flow invariant not expressible to the compiler; do not require noisy validation for a proven guarantee.',
    supportingPublications: ['ub-mode-guide-rev-3da62bf', 'effective-typescript-2e', 'code-complete-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'effective-typescript-2e',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
