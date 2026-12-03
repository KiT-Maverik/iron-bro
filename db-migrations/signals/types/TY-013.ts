import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-013.md; original historical ID TY-013. */
const signal = {
    slug: 'static-type-contracts-mistaken-for-runtime-validation',
    name: 'Static Type Contracts Mistaken for Runtime Validation',
    summary:
        'Untrusted runtime values are treated as validated because a TypeScript type or annotation describes their expected shape.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types', 'api'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A TypeScript interface, type alias, generic return annotation or cast is used as though it verifies the shape of an **untrusted runtime value**. TypeScript types are erased, and an annotation on a value returned by `fetch()`, `JSON.parse()`, an IPC message or another external producer does not itself validate the value. Code then reads fields or dispatches on variants whose presence and meaning have not been established at the trust boundary.\n\nThis is different from an unsafe cast in isolation (**TY-001**) and from independently maintained schema/type definitions (**TY-004**). The root cause here is a missing or ineffective runtime trust-boundary check; an unsafe cast can be one symptom.',
    consequences:
        '- Malformed or unexpected data may be accepted as a trusted domain object and later cause failed operations, corrupted state or misleading decisions.\n- A supposedly exhaustive union may encounter unrecognized discriminants or missing required fields at runtime.\n- Readers may incorrectly infer that a compile-time contract protects external input, especially if a helper exposes a strongly typed API without proving the contract.',
    detection:
        "1. Locate values entering from JSON parsing, HTTP, storage, message queues, plugins or other producers not proved to honor the consumer's TypeScript types.\n2. Trace the flow into typed variables, generic deserializers, assertions and public functions. Identify the **first use requiring a stronger invariant** (required property, numeric range, discriminant, nested structure).\n3. Determine whether the upstream protocol, a runtime schema/guard, a parsing adapter, a trusted generated validator or another authoritative mechanism actually establishes those invariants. Check error handling and whether validation covers nested/optional/union cases that downstream code relies on.\n4. Report only when a consequential assumption remains unvalidated at the relevant boundary. Evidence should name the input, assumed contract, missing/insufficient check and concrete invalid shape. An annotation such as `const data: User = await response.json()` is a diagnostic lead, not by itself proof of an exploitable defect.\n\nDo not conflate TypeScript's ability to emit JavaScript in the presence of certain diagnostics with proof that the deployment process ignores type-check failures; inspect the build/CI gate separately.\n\n**Unknown-origin generic contract check (Effective TypeScript, Item 46):** review parsers and deserializers that return a caller-selected generic `T` (for example `parseYAML<T>(text): T`) without receiving a validator, schema or other proof that the parsed value meets `T`. A return-only type parameter acts like an unchecked assertion: callers choose any desired shape, not one established by the parser. Prefer `unknown` at the external boundary, then a validated decoder or a reliably typed provider; `unknown` only blocks unsafe compile-time use and does not itself validate data. A deliberate `as T` still needs a justified invariant.\n\n**Runtime reconstruction options (Effective TypeScript, Item 74):** declaring `CreateComment` as an interface cannot validate an incoming HTTP request because TypeScript declarations are erased. Review whether a runtime schema such as Zod, a generated JSON Schema validator, a checked custom guard or another authoritative protocol boundary actually verifies the required fields. If a static contract and schema are independently maintained, that is the separate drift mechanism in TY-004; prefer a canonical source and do not emit two findings for one missing validation step. No particular schema library or generator is universally required.",
    remediation:
        'Validate or parse untrusted data at the appropriate boundary using a schema, precise custom guard or equivalent trustworthy protocol guarantee. Convert the validated result into the domain type and make failures explicit. Keep the runtime and static representations derived from one source when appropriate, without introducing redundant validation at already trusted internal boundaries. For union variants, validate the discriminant and variant-specific fields; do not rely on erased interface names in runtime `instanceof` checks.',
    exceptions:
        'Values produced by type-checked code in the same trusted compilation boundary may not need another runtime schema. Runtime frameworks may already enforce input contracts before application code receives them; verify that guarantee instead of flagging the TypeScript annotation. Internal narrow helper functions may safely accept previously validated values. Intentional best-effort parsing can be legitimate when downstream logic treats unknown or partial values as such.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
