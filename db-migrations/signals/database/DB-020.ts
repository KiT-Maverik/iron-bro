import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-020.md. Historical DB-020 is not a database key. */
const signal = {
    slug: 'database-inconsistent-encodings-of-the-same-domain-value',
    name: 'Inconsistent Encodings of the Same Domain Value',
    summary:
        'Equivalent persistent business values use incompatible codes, representations or formats, requiring repeated ad hoc interpretation.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The same logical value appears under several uncoordinated persistent representations: e.g. `US`, `USA`, and `U.S.` for a required canonical country code, or materially inconsistent phone-number formats consumed by multiple systems. Data-entry and query paths rely on scattered cleanup, string comparisons or format guesses without a shared normalization and round-trip contract.',
    consequences:
        'Filters, grouping, reporting, joins, deduplication and validation may disagree about equality. Repeated conversion code introduces inconsistent behavior, and schema migrations become harder when unknown or ambiguous variants exist.',
    detection:
        '- Inspect schema fields, seed/reference data, normalization functions and SQL predicates for multiple representations of the **same** domain fact. Find consumers that compare, transform or validate values differently.\n- Verify that codes truly have the same meaning in the relevant locale/domain; compare canonicalization with actual precision, metadata and display requirements.\n- Inspect constraints and ingestion/migration paths. Demonstrate a plausible equality, grouping, join or downstream interpretation error, or an unbounded proliferation of conversion code. Do not flag legitimate localization, original-source records, or consciously distinct historical semantics.\n- SQLA-010 addresses business vocabulary **embedded in schema DDL**; this signal addresses **inconsistent stored encodings**. DB-017 addresses independently meaningful attributes hidden in composite fields.\n\n**Reference-value transitions (Ambler and Sadalage, Ch. 11):** After changing a persisted label or code, check matching predicates, views, validations and external consumers for outdated literal comparisons. First distinguish immutable identity from presentation wording; where meanings must survive a rename, prefer stable keys or a coordinated translation contract rather than duplicating names as business identities.',
    remediation:
        'Choose an explicit canonical value representation and normalize at the authoritative ingestion/write boundary, with appropriate validation, typed lookups or database constraints. Preserve original data where audit/legal provenance matters; migrate legacy variants with explicit mappings and quarantine ambiguous cases. Test round trips and consumer queries after migration.',
    exceptions:
        'Multiple display formats, locale-specific external interfaces, source-system snapshots and deliberately lossless raw/canonical dual columns may be correct if their semantics and synchronization contracts are explicit. Never normalize away distinctions such as international postal-code letters or leading zeros.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
