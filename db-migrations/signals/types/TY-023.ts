import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-023.md. */
const signal = {
    slug: 'unchecked-indexed-lookups-assumed-present',
    name: 'Unchecked Indexed Lookups Assumed Present',
    summary:
        'Indexed access is trusted to return a present, correctly typed value although the runtime key, index or enumerated property may violate that guarantee.',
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
        "Code reads an array element or dictionary value through a runtime index or key, then immediately treats the result as a defined value even though the collection does not guarantee that index/key exists. For example, `const xs = [0, 1, 2]; xs[3]` is `undefined` at runtime, but ordinary TypeScript indexing of `number[]` may be inferred as `number`. Likewise, a `{[id: string]: string}` signature describes a value type but does not establish that every string key is populated.\n\nThe signal targets a **missing presence or key-domain guarantee at an actual lookup-and-use site**, not a blanket rule that every index access needs a guard. A `for...in` key asserted as `keyof T` may also select an _existing_ extra property whose value does not have the type promised for declared keys; presence alone does not make that assertion sound. It differs from TY-002's unnecessarily broad object contracts, TY-013's unvalidated external values, and TY-021's inaccurately modeled value-space declarations.",
    consequences:
        '- A property or method is called on `undefined`, causing a runtime exception on missing array elements, sparse arrays or absent dictionary keys.\n- Unchecked values flow through more code as if they were present, obscuring the original lookup fault.\n- Passing tests may cover populated keys while production allows absent or dynamically computed indices.',
    detection:
        "1. Find indexed array, tuple, `Record`, dictionary or map-like reads whose keys or numeric positions depend on runtime input, stored data, arithmetic or iteration. Include `for...in` loops that assert arbitrary enumerated keys to a closed `keyof` union.\n2. Establish whether the key can actually be missing **or can lie outside the assumed typed key domain**. Examine bounds, sparse arrays, deletions, dynamic data, extra enumerable properties, key normalization and the producer's construction guarantees.\n3. Trace the result into operations requiring a specific value or type (dereference, arithmetic, formatting, domain dispatch). Demonstrate a reachable absent lookup or a present-but-incompatible extra-key value with a consequential outcome, rather than flagging every bracket expression.\n4. Check whether `noUncheckedIndexedAccess`, a `T | undefined` contract, an explicit presence check, a verified bounds invariant or a tuple-specific guarantee already handles absent values. These mechanisms do **not** by themselves prove that a `keyof` assertion over extra runtime keys is safe; confirm the key set and actual values separately. Use the project's effective TypeScript configuration.\n\n**Structural extra-key iteration (Effective TypeScript, Item 60):** a function accepting a structurally typed object `ABC` can receive an instance with additional enumerable properties. Iterating it with `for...in`, then asserting each runtime key `as keyof ABC`, does not prove that the key belongs to `ABC`; a legitimate extra key can lead to a value outside the declared union and an unsafe downstream operation. Confirm that the function relies on only documented keys or on a particular value type before reporting. For arbitrary values use `Object.entries` with guards, for known keys iterate an explicit, verified key set, and consider `Map` when dynamic keys are a real API requirement. Do not label type assertions unsafe when a closed-key invariant is actually established; inherited enumerable keys and JS version/compiler settings also matter.",
    remediation:
        'At truly optional lookups, represent the result honestly as `T | undefined` and handle absence before consequential use. Prefer `Map.get` or another explicit lookup contract when a key domain is genuinely open, and use tuple types or verified bounds when index presence is structurally guaranteed. When enumerating an open object, validate or narrow `Object.entries` values, or iterate a verified finite key list instead of blanket-casting `for...in` keys to `keyof T`. Consider `noUncheckedIndexedAccess` only after accounting for migration cost and indexed loops. Test absent keys, out-of-range indices, sparse arrays and extra properties with incompatible values where applicable.',
    exceptions:
        'Known literal tuple positions, checked bounds, validated mandatory-key maps and construction-enforced index ranges may guarantee presence. `for...of` avoids arbitrary key assertions, but it is **not** proof that every iterated value is defined: sparse arrays yield `undefined` for holes, and a collection may explicitly contain `undefined`. Do not require redundant runtime guards where a stronger invariant is established; an unchecked read alone is only a review lead until a missing value is plausible and consequential.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
