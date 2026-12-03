import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-026.md. */
const signal = {
    slug: 'public-api-exposes-inaccessible-type-names',
    name: 'Public API Exposes Inaccessible Type Names',
    summary:
        'An exported TypeScript API mentions non-exported public parameter or result types, forcing consumers into awkward type extraction instead of stable imports.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types', 'api'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A published TypeScript function, class method or other public declaration uses a named parameter, return, field or callback type in its **consumer-facing contract**, but that named type is not exported through a supported package entry point. Consumers can call the API but cannot directly import the type to declare interoperable values, mocks, adapters or helper signatures. They must reconstruct an equivalent interface, use `ReturnType<typeof fn>` or `Parameters<typeof fn>[0]`, or reach into an unsupported internal path.\n\nThis concerns an **unnecessarily inaccessible name already part of a documented public contract**, not every private implementation type or a mandate to export all internal interfaces. TypeScript can often infer or extract a usable structural type; the actionable issue is real consumer friction or accidental coupling, not a claim that imports are categorically impossible.',
    consequences:
        '- Integrators duplicate type structures or use cumbersome utility-type extraction, risking drift or unreadable code.\n- Deep imports from internal files can break on otherwise compatible package updates.\n- Public type contracts become difficult to compose or re-export consistently across supported consumers.',
    detection:
        '1. Inspect exported API declarations, generated `.d.ts` entry points and public barrel exports, including return, argument, property and callback type references.\n2. Identify a named type present in an exposed signature but absent from supported package exports. Check whether the consumer legitimately needs to name it, e.g., for a typed fixture, wrapper, reusable callback or interoperability helper.\n3. Demonstrate the import failure or a real workaround (deep import, duplicate structural declaration, complex `ReturnType`/indexed `Parameters`) and its maintainability cost.\n4. Distinguish legitimate unnameable inferred internals, deliberately opaque/branded implementation types, anonymous object signatures, and public contracts with a stable existing alias. A type is not automatically required as a named import merely because a utility type can extract it.',
    remediation:
        "Export stable public type names from the package's supported entry points for contracts the library intends consumers to reference. Keep implementation-only shapes private. Verify the compiled declaration file, barrel/module-resolution paths, and an actual downstream type-checking example; preserve compatibility if the package promises stable exports. Where opacity is intentional, design an explicit public handle or helper interface rather than exposing internal details solely for convenience.",
    exceptions:
        'Private implementation classes, intentionally sealed internals, locally inferred values and anonymous structural return types can remain unexported if consumers have an adequate supported contract. Exporting a sensitive implementation detail as part of a stable public API can itself create unwanted compatibility obligations; verify use before promoting it.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
