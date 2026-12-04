import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/bloaters/primitive-obsession.md. Historical RG-CS-003 is not a database key. */
const signal = {
    slug: 'refactoring-guru-primitive-obsession',
    name: 'Primitive Obsession',
    summary:
        'Primitive values, type codes or string-keyed structures stand in for domain concepts whose rules should be explicit.',
    source: 'ai',
    category: SignalCategoryCode.CDQ,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A domain concept is represented only by raw strings, numbers, flags or ad hoc constants because adding a primitive seems cheap. The source identifies three forms: values such as currency or phone numbers that merit explicit behavior; integers/strings used as **type codes**; and heterogeneous arrays accessed through string field names. The issue arises when callers repeatedly reconstruct meaning and constraints, not merely when primitives are present.',
    consequences:
        'Similar scalar types permit semantic mix-ups and scattered validation. Repeated dispatch on type codes can leave variants inconsistent; index-based pseudo-objects spread an implicit data schema across consumers.',
    detection:
        'Trace creation, transformations, validation and use of a suspect value. Confirm concrete evidence such as mixed-up units, repeated format checks, distributed role-code branching or string keys standing in for stable fields. Determine whether schema validation, branded types, exhaustive unions or explicit records already solve the concern. **TY-009** specifically covers interchangeable domain primitives: do not report both IDs for the same mistake; use this broader signal for additional type-code/field-simulation mechanisms.',
    remediation:
        'Use **Replace Data Value with Object** or a small validated value type when domain behavior/invariants are real. Use **Introduce Parameter Object** or **Preserve Whole Object** for cohesive argument groups. For type codes, **Replace Type Code with Class** expresses the concept; **Replace Type Code with Subclasses** or **State/Strategy** is warranted when behavior varies, while a closed union and exhaustive match may be simpler. For heterogeneous positional data, **Replace Array with Object** gives fields names. Keep boundary serialization explicit and test invalid inputs and all variants.',
    exceptions:
        'Raw values suit local counters, arithmetic, well-defined wire formats and simple options. Do not invent wrapper classes, inheritance or factories where no important constraint or behavior is lost.',
    supportingPublications: [
        'secure-by-design',
        'refactoring-guru-smells-primitive-obsession',
        'refactoring-guru-replace-data-value-with-object',
        'refactoring-guru-replace-type-code-with-class',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
