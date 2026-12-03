import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-014.md; original historical ID TY-014. */
const signal = {
    slug: 'structural-compatibility-mistaken-for-nominal-guarantees',
    name: 'Structural Compatibility Mistaken for Nominal Guarantees',
    summary:
        'TypeScript-compatible object shapes are trusted as if they came through a class constructor or another required invariant-establishing path.',
    source: 'ai',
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
        'TypeScript uses structural typing: a value can satisfy an object or public class type merely by having the required public members. A consumer nevertheless treats compatibility with that type as proof that a specific constructor, parser, factory or validation step ran. An independently built plain object can meet the declared shape while violating the actual invariant, such as a class whose constructor restricts a number to a documented range.\n\nThis is not a defect in structural typing. It is a mismatch between the contract **the consumer relies on** and the guarantee the type actually expresses. Unlike **TY-009**, the risk is not just interchangeable primitive identifiers; the presumed provenance or lifecycle of a structurally compatible object matters.',
    consequences:
        '- Constructor-only range checks or normalization can be bypassed while TypeScript accepts the assignment.\n- A method can operate on an object that has the right properties but lacks a required construction or lifecycle guarantee.\n- Downstream guards and tests may assume a class instance or sealed object when the public structural type does not establish that fact.',
    detection:
        '1. Identify a class/interface consumed as though its values were created only by a specific checked constructor, factory, validator or other invariant-establishing operation.\n2. Inspect its public members and assignments, mocks, object spreads, deserialization paths or structural substitutes. Determine whether a plain object with the same public members can be accepted despite violating the promised invariant.\n3. Confirm an actual consequential dependency on provenance or validation, not merely a class used as a data-shaped interface. Provide an illustrative counterexample accepted by the current type checker or trace a reachable unchecked construction route.\n4. Check whether private/protected members, branded types, guarded factory APIs, runtime schema validation or encapsulation already close the gap. Structural mocks are often a _benefit_ for dependency injection and tests, not a problem to be removed.\n\nFor object iteration over arbitrary additional keys, separately evaluate whether the implementation incorrectly assumes an exact/sealed key set; do not label every value with extra properties invalid.',
    remediation:
        'Make the required invariant explicit and enforce it at the relevant creation or input boundary. If nominal construction identity is material, use an appropriate inaccessible private/protected member, opaque brand or encapsulated factory whose contract is controlled; for external JSON, parse/validate rather than relying on a class annotation. If only a structural interface is needed, remove claims that a constructor must have executed and program against the actual exposed structure.',
    exceptions:
        'Structural compatibility is the intended and often preferable TypeScript design for plain data, adapters, fakes and interface-based testing. Additional object properties are legal and commonly harmless. Private branding or runtime conversion can make APIs unnecessarily restrictive; require evidence of a relevant invariant before recommending it.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
