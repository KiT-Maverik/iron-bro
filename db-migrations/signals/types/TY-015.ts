import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-015.md. */
const signal = {
    slug: 'object-wrapper-types-used-in-primitive-contracts',
    name: 'Object Wrapper Types Used in Primitive Contracts',
    summary:
        'TypeScript APIs or runtime logic use boxed primitive object types where primitive values are intended, introducing incompatible or misleading semantics.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Code declares a scalar API with boxed object types such as `String`, `Number`, `Boolean`, `Symbol` or `BigInt` instead of `string`, `number`, `boolean`, `symbol` or `bigint`, or it deliberately constructs boxed strings, numbers or booleans where ordinary primitives are expected. The object types can accept surprising values or fail to satisfy primitive-consuming functions. In JavaScript, for example, `new Boolean(false)` is an object and therefore truthy despite wrapping a false primitive.\n\nThis is a TypeScript/JavaScript contract design issue, not a blanket prohibition on ordinary calls to `String(value)`, `Number(value)`, `Boolean(value)`, `Symbol()` or `BigInt()` used to produce **primitive** values.',
    consequences:
        '- Public or library contracts may accept boxed values that cannot be passed to APIs requiring primitives.\n- Truthiness, strict equality, serialization and runtime identity can differ from the primitive semantics the caller expects.\n- Developers may add casts or conversions to work around mismatched wrapper types, obscuring the intended data model.',
    detection:
        '1. Inspect public function parameters, model fields, generics and type aliases declared with capitalized built-in wrapper types, and runtime uses of `new String`, `new Number` or `new Boolean`.\n2. Trace the value into consumers expecting a primitive; reproduce a relevant assignability error or runtime semantic difference (for example, a boxed false value used in a condition) before raising a finding.\n3. Distinguish intentional interop with a library that really uses boxed objects, and distinguish callable primitive-conversion functions from constructing wrappers.\n4. Report when the contract intends a scalar value but inadvertently describes or creates a wrapper object. Do not flag every appearance of `String`, `Boolean`, `Symbol` or `BigInt` as a constructor/function.',
    remediation:
        'Use lowercase TypeScript primitive types for scalar contracts and ordinary primitive values in data flow. Where a wrapper arrives from a genuine integration boundary, unwrap or normalize it once and test the resulting behavior. Preserve any legitimate object identity or metadata requirements; replacing a wrapper object can be a behavioral change.',
    exceptions:
        'Some legacy APIs or explicit interoperability layers intentionally work with wrapper objects, their prototype methods or object identity. The JavaScript built-ins `Symbol()` and `BigInt()` return primitive values when called normally; their use is not inherently suspicious. A type used to describe a deliberately boxed runtime value can be accurate and should not be reported merely for its capitalization.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
