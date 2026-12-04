import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-020.md. */
const signal = {
    slug: 'redundant-internal-type-representations-and-conversions',
    name: 'Redundant Internal Type Representations and Conversions',
    summary:
        'One internally controlled domain concept has multiple shapes that require repeated translations without a real semantic or integration boundary.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The same internally owned domain concept is represented by near-identical shapes or type definitions, and routine workflows repeatedly convert between them even though the values and invariants mean the same thing. For example, one internal student record uses `first_name` and another uses `firstName`, so internal calls repeatedly execute mechanical key-translation helpers although both representations could use one canonical shape.\n\nThis is an avoidable **representation conversion** smell, not proof that every domain model, database row and public DTO must be identical. AR-015 addresses multiple independent authorities for a fact; this signal focuses on needless runtime conversion of the same values across an internal boundary. If both describe the same underlying issue, report only one finding.',
    consequences:
        '- Mapping steps introduce field-renaming mistakes, dropped values, allocations and synchronization work.\n- A new domain field requires updates to multiple shape definitions and conversion helpers with no corresponding semantic distinction.\n- Consumers must understand parallel representations when a single canonical internal contract would suffice.',
    detection:
        '1. Find two or more object shapes or aliases representing the same entity and trace conversions between their creators, functions and consumers.\n2. Check whether their meaning, invariants and ownership actually match. Follow a representative execution path and identify needless conversions or repeated round trips.\n3. Establish a material source-level maintenance cost or a realistic lost/incorrect field, and verify that the application has authority to align those internal representations.\n4. Before flagging, inspect database schemas, public API compatibility, protocol versioning, security projections, view models and separate bounded contexts. Those boundaries may legitimately require adapters or distinct ownership.',
    remediation:
        'Choose one canonical shape for genuinely identical internal concepts, update internal APIs to use it, and remove redundant mapping code. Keep necessary translation at an actual external or persistence boundary rather than leaking alternate shapes throughout the domain. Test representative fields, optionality, serialization and compatibility before eliminating transformations.',
    exceptions:
        'Transport DTOs, persistence records, external wire conventions, versioned contracts, CQRS views and independent domains may need intentionally different models. Simple, localized adapters at such seams are often a healthy architecture. Do not unify semantically distinct types solely because their fields look similar, and do not report generated projections that have no meaningful drift or maintenance cost.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
