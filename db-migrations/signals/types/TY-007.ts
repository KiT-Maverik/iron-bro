import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-007.md; original historical ID TY-007. */
const signal = {
    slug: 'optionality-overuse',
    name: 'Optionality Overuse',
    summary: 'Required properties are made optional to silence compiler errors or reuse overly broad structures.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Properties required by a concrete entity are optional because a shared structure represents incompatible entities.\n\nA related boundary mistake is reusing a **permissive input/options type as a producer's return type** even when the operation promises a complete, normalized result. Callers then receive optional fields and multiple input variants they must defensively check, though the producer already guarantees canonical values. The issue is an inaccurately broad **output contract**, not accepting flexible input by itself.",
    consequences:
        '- Callers and consumers must handle impossible missing states through repeated assertions, fallbacks or unsafe casts, undermining static correctness guarantees.\n- Required data may be silently omitted from construction and reach runtime validation or persistence with the wrong shape.\n- A successful operation with a broad output type forces consumers to branch, assert non-null, or normalize data that its producer should already have made canonical.',
    detection:
        '**Over-defensive optional state (Secure by Design, Chapter 12):** Where a fully constructed Order must have an Address, inspect whether `Optional<Address>` is used anyway, forcing callers into repeated missing-value branches with no valid domain meaning. Confirm whether drafts or staged inputs legitimately allow absence; only flag optionality that permits invalid final states or hides a missing invariant. Use TY-006 instead for the underlying invalid-state model when one root cause explains both.\n\n- Identify a concrete entity or operation whose invariant requires a field or argument, then compare it with the type/schema that marks the value optional.\n- Trace call sites and validators: check whether optionality permits a state impossible or invalid for that entity, causing non-null assertions, fallbacks or runtime errors. Distinguish partial input/patch contracts and legitimate phased construction.\n- For functions accepting optional settings, aliases or multiple input shapes, compare the documented success postconditions with their declared return types. If a producer always supplies a required field or canonical representation, identify downstream defensive checks or casts caused by reusing the looser input type. The canonical type should reflect true output guarantees, not invented ones.\n- Compare non-null success guarantees against nullable aliases that force defensive optional chaining or assertions; show a real mismatch rather than categorically banning `null` or `undefined` in aliases.\n- Trace optional input configuration through normalization and downstream calls. Confirm inconsistent defaults, forgotten forwarding, or invalid missing-property states before proposing a required field.\n- Raise a finding only when the declared type fails to express a real required invariant; an optional field is not itself evidence of a defect.\n\n**Nullable aliases and optional defaults (Effective TypeScript, Items 32 and 37):** identify core aliases that include `null` despite a consumer contract requiring a present entity. Prefer a non-null base `User` and explicit `User | null` at boundaries that genuinely allow absence; an intentionally named nullable alias is not wrong. Check optional settings passed through many layers for forgotten propagation and duplicated, inconsistent defaults. If the application promises a normalized domain object, establish the default once at the appropriate boundary rather than forcing each consumer to guard independently.',
    remediation:
        '- Model distinct lifecycle/entity variants as specific required fields or discriminated unions, and derive static types from canonical runtime schemas where possible.\n- Keep partial/patch/draft inputs explicitly separate from fully materialized domain records; validate transitions at appropriate boundaries.\n- Keep a canonical full domain/result type for validated outputs and introduce a separate input type (for example, `Partial`, a union of supported input representations, or a specific options schema) when flexible input is legitimate. Normalize inputs before returning or persisting results.\n- Prefer accepting only the capabilities an operation needs, such as `Iterable<T>` for a read-only iteration, instead of requiring an array without reason. This is a convenience and modeling check, not a mandate to change every signature.\n- Migrate callers and tests, verifying formerly invalid missing-field states are rejected without harming legitimate optional flows.',
    exceptions:
        "- Patch requests, partial drafts, progressive builders and legitimately absent domain values should use explicitly modeled optionality.\n- Requiring every field too early can create fabricated defaults; the correct invariant depends on the entity's lifecycle stage.\n- A result may legitimately be partial, streaming or best-effort. Its return type must honestly express uncertain fields and failure variants; do not force strict outputs unsupported by the implementation.",
    supportingPublications: ['secure-by-design', 'jlevy-lessons-spec-driven-agent-coding', 'effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'effective-typescript-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
