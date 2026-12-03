import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-010.md; original historical ID TY-010. */
const signal = {
    slug: 'overengineered-type-system',
    name: 'Overengineered Type System',
    summary: 'Complex conditional and recursive types add maintenance cost without proportionate safety value.',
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
        "Deep conditional, recursive, or generic types are introduced without demonstrated contract benefits. The issue is unnecessary complexity relative to callers' needs, not generic functions or currying by themselves. This can also occur when superfluous type parameters, deeply nested type transformations, or brittle recursion impose unnecessary constraints on users or fail to handle inputs the public API claims to support.",
    consequences:
        '- Compiler errors and refactoring become more difficult than the domain requires.\n- A non-tail-recursive type transformation can hit compiler instantiation-depth limits on otherwise supported input sizes.\n- Consumers may see deeply nested helper intersections or irreducible type display instead of a comprehensible documented result.',
    detection:
        "Inspect representative consumers of the generic API. Determine whether callers must repeatedly specify interdependent type parameters, cast results or wrap invocations because the chosen inference boundary hides useful information. Compare a simpler function signature or a deliberately **staged inference site** (curried factory or class instance fixing one type parameter) before claiming advanced generics are overengineered. Report only unnecessary cognitive, maintenance or compiler-performance cost demonstrated at real call sites; do not penalize a justified generic type system merely for its syntax.\n\n**Type parameter necessity (Effective TypeScript, Item 51):** list each parameter of an exported generic API and identify what relationship it actually enforces between arguments, results, fields or inferred types. A type variable appearing only in a return type can let the caller choose an unjustified result (also a trust-boundary risk in TY-013); a parameter needlessly introduced for an unrelated argument adds complexity and weakens the surface contract. Consider `unknown` or a concrete type for values whose types are not related to the result. Do not mechanically count textual references: inferred usage, constraints and true relationships matter.\n\n**Consumer-readable type display (Item 56):** inspect representative hover/error output from an exported generic helper. Repeatedly exposing accidental `Partial<Pick<...>> & Omit<...>` internals can hinder users, but TypeScript is free to display equivalent types differently and hover layout alone is not a correctness defect. Require documented consumer confusion or excessive wrapper/cast work before reporting. A narrowly scoped `Resolve<T>`-style mapped type can help, but only when it preserves contracts and does not raise compiler cost.\n\n**Compiler-instantiation limit (Item 57):** if a recursive template-literal or mapped type is used for realistic, supported strings or tuple depths, compile a boundary case in the project's TypeScript version. Recursion that adds a result _after_ the recursive step may hit instantiation limits earlier than an accumulator/tail-recursive formulation. Diagnose actual compiler depth/latency or invalid inferred output rather than condemning recursion in isolation; no universal depth threshold can be inferred from a TypeScript 5.4.5 sample.\n\n**Code-generation alternative (Item 58):** compare a recursive/conditional type system with a deterministic generator when the project already owns an authoritative SQL, JSON schema or other source contract. Codegen may make the type relationship testable and outputs inspectable, with CI verifying generation plus a clean diff. That is an alternative, not a mandate: generation must have a reproducible toolchain, stable ownership and no manually edited duplicate source of truth (AR-015). Simple, performant generic helpers should remain generic.\n\n**TypeScript performance attribution (Effective TypeScript, Item 78):** first distinguish `tsc` compilation time from `tsserver` editor latency. Use compiler diagnostics, profiling or reproducible representative projects to determine if large literal unions, costly inferred return types, deep conditional types or complex intersections are materially responsible. Only then evaluate an explicit return annotation, an interface rather than intersection, or simplification of a known problematic type. A slow build caused by unrelated dependencies, non-incremental projects or CI scope is not evidence that the generic type design itself is overengineered.",
    remediation:
        'Choose the simplest reusable type design that preserves the relationships real consumers need. Remove type parameters that establish no meaningful relationship, stabilize user-facing result types where justified, and apply accumulator-based recursion only when supported inputs encounter compiler depth or performance problems. For schema-derived contracts, compare maintainable generated types with a hand-written type-level interpreter, including the added generation/CI maintenance cost. For partial generic inference, a small typed factory, a curried function or a class instance can intentionally fix one parameter at a first call and infer another at a later call. Prefer that focused solution over repeated explicit type arguments or a sprawling hierarchy, and verify use-site readability with representative calls.',
    exceptions:
        "Complex types are warranted when they enforce important contracts. For example, a type that preserves valid child slugs for compile-time navigation may justify extra complexity if the application explicitly requires it. A staged inference design supported by Effective TypeScript's Item 28 is a legitimate ergonomic solution, not evidence of excess abstraction by itself.",
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
