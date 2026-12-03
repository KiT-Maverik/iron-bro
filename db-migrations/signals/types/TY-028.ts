import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-028.md. */
const signal = {
    slug: 'typescript-runtime-syntax-incompatible-with-the-execution-toolchain',
    name: 'TypeScript Runtime Syntax Incompatible with the Execution Toolchain',
    summary:
        'Source relies on TypeScript-only runtime transforms that the configured loader or production build does not perform.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['types', 'tooling'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A TypeScript source file uses a construct that requires a runtime JavaScript transformation—such as a traditional `enum`, constructor parameter property or transform-dependent decorator—but a supported execution path only strips type syntax or otherwise lacks the corresponding transform. Source may pass type checking and work under one builder, while another supported loader, test runner or deployment target cannot parse or execute it.\n\nThis is a **demonstrated source/runtime compilation contract mismatch**, not a general objection to TypeScript-specific syntax. The companion source recommends ECMAScript alternatives for portability; it does not establish that every `enum`, legacy decorator or parameter property is inherently defective.',
    consequences:
        '- Runtime or integration tests fail at module load time even though `tsc --noEmit` succeeds.\n- A second compiler or runtime interprets decorators, enum objects or parameter initialization differently, potentially changing public API behavior.\n- Toolchain upgrades or mixed ESM/loader paths can break only one environment, creating hard-to-locate inconsistencies.',
    detection:
        "1. Find TypeScript constructs whose semantics require emitted JavaScript beyond pure type erasure: ordinary `enum`, parameter properties, legacy decorators or another transform-specific extension.\n2. Trace the actual build/execute paths from source to the JS consumed by the app, server, test runner or package users. Compare the supported TS/JS transforms and compiler options, including whether multiple paths run different transpilers.\n3. Reproduce a relevant unsupported syntax or runtime-semantic mismatch on **a supported execution path**, or establish a credible, concrete boundary with an unsupported transform requirement. Do not infer a defect from syntax alone.\n4. Determine whether the project already compiles those constructs correctly, constrains its supported runtime, or uses an intentional decorator/emit pipeline. Do not confuse TypeScript `private`'s type-level access restriction with ECMAScript `#private` runtime privacy; that is a different contract risk.",
    remediation:
        'For an erasure-only execution path, replace unsupported runtime syntax with supported ECMAScript constructs where they preserve API behavior (for example, a literal union plus an object for runtime enum values, or explicit constructor property assignments), or configure the supported loader to run the necessary transform consistently. Keep type checking and runtime emission targets aligned across development, tests and production. Verify real generated JS and supported runtime behavior before and after change; compatibility requirements may make a controlled transform preferable to a rewrite.',
    exceptions:
        "A project using a compatible TypeScript compiler and a single documented runtime path may correctly use transformed constructs, including numeric enums with reverse mappings. Frameworks can require decorators with a specific supported implementation. A syntax feature's existence does not constitute a finding without a broken or at-risk supported execution contract.",
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
