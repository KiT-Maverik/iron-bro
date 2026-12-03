import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/organizing-data/association-direction-misaligned-with-use.md; historical RG-RT-009 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-association-direction-misaligned-with-usage',
    name: 'Association Direction Misaligned with Usage',
    summary: 'Object relationships use an unnecessary or missing navigation direction relative to real consumers.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Object relationships expose or maintain navigation inconsistent with real use. A frequently required reverse lookup may be reconstructed through costly scans, while an unused reverse reference may add synchronization obligations. **Neither usage frequency nor two-way navigation alone requires a persistent bidirectional link.**',
    consequences:
        'Missing navigation causes duplicate scans; redundant reverse links add synchronization and ownership complexity.',
    detection:
        'Identify concrete read paths, association updates and owner boundaries. Measure whether reverse lookups are expensive at expected scale and whether an index, query or derived projection already solves them. For bidirectional references, inspect all creation, replacement and deletion paths for inconsistency or reference cycles; verify that callers truly need both directions.',
    remediation:
        'If bidirectional state is justified, establish one coordinated update mechanism and tests for add/remove/reparent operations. Otherwise, use a query/index, derived lookup, ID reference or unidirectional relationship to avoid duplicated mutable state. Evaluate ORM fetching, database constraints, serialization and lifecycle semantics before changing association direction.',
    exceptions:
        'Graph models, ORM navigations, indexed stores and read models often intentionally support multiple traversal directions without keeping two independently mutable fields. Do not introduce redundant mutable reverse pointers merely to avoid an inexpensive lookup.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-change-unidirectional-association-to-bidirectional',
        'refactoring-guru-change-bidirectional-association-to-unidirectional',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
