import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-006.md; independently assigned editorial identity. */
const signal = {
    slug: 'generic-attribute-store-replacing-known-relational-schema',
    name: 'Generic Attribute Store Replacing Known Relational Schema',
    summary:
        'Known, constrained domain attributes are stored as generic name/value rows instead of being modeled explicitly.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An entity-attribute-value table stores core predictable attributes as arbitrary names and generic values to avoid schema changes. The application must reimplement the type, presence, permitted-name and relationship rules that the relational schema could otherwise enforce.',
    consequences:
        'Invalid or missing mandatory attributes, inconsistent names and incompatible types can persist; ordinary filtering, sorting and reports require reconstruction or repeated joins.',
    detection:
        'Inspect entity_id/attribute_name/value tables and dynamic attribute access. Distinguish fixed domain fields from genuinely user-defined metadata; check type, mandatory attributes, allowed names, references and representative reporting queries. Confirm missing invariants or disproportionate query complexity; the table shape alone is insufficient.',
    remediation:
        "Promote known core fields into typed columns with constraints. Select single-table, concrete-table or class-table inheritance according to subtype variation and query needs; for genuinely dynamic attributes use a bounded, explicitly validated extension store and suitable indexes. Migrate and verify existing values before switching readers.\n\nNormalization is not the same as splitting every attribute into generic child rows; evaluate the domain's actual dependencies and constraints.",
    exceptions:
        'Dynamic product specifications, configurable forms or sparse user-defined fields may justify an EAV subset when validation, search and access costs are deliberately handled. Structured JSON or a document store is not automatically a defect; evaluate its actual contracts.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
